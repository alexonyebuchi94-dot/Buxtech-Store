import express from 'express'
import { nanoid } from 'nanoid'
import { createOrder, getOrder, getAllOrders, getOrdersByEmail, updateOrderStatus, markOrderSeen } from '../data/orderStore.js'
import { requirePerm, requireCustomer } from '../middleware/auth.js'
import { isBlocked, upsertCustomer, takeStock, restoreStock, promosCol, cartsCol } from '../lib/shop.js'
import { patchOrder } from '../data/orderStore.js'
import { findUserById } from '../data/userStore.js'
import { sendOrderConfirmationEmail, sendOrderStatusEmail } from '../lib/email.js'
import { sendSms } from '../lib/sms.js'

const router = express.Router()

// GET /api/orders/admin/all — list every order (admin only)
router.get('/admin/all', requirePerm('orders'), async (req, res) => {
  res.json(await getAllOrders())
})

// GET /api/orders/mine — orders belonging to the logged-in customer,
// matched by their account email
router.get('/mine', requireCustomer, async (req, res) => {
  const user = await findUserById(req.userId)
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json(await getOrdersByEmail(user.email))
})

// POST /api/orders — create a pending order before sending the customer to Paystack
// (or, for pay-on-delivery, an already-confirmed order needing no online payment)
router.post('/', async (req, res) => {
  const { customer, items, subtotal, deliveryFee, total, totalWeight, paymentMethod, discount, vat, pointsDiscount, promoCode, paymentChannel, checkoutMode, shippingMethod, shippingPayment, shippingDue, cartSessionId } = req.body

  if (!customer?.email || !customer?.name || !items?.length) {
    return res.status(400).json({ error: 'Missing required order details' })
  }

  if (await isBlocked(customer.email)) return res.status(403).json({ error: 'This account can’t place orders. Please contact customer service.' })

  const method = paymentMethod === 'pay-on-delivery' ? 'pay-on-delivery' : 'paystack'

  const order = await createOrder({
    id: nanoid(10),
    customer,
    items,
    subtotal,
    deliveryFee,
    total,
    discount: discount || 0,
    vat: vat || 0,
    pointsDiscount: pointsDiscount || 0,
    promoCode: promoCode || null,
    paymentChannel: paymentChannel || null,
    checkoutMode: checkoutMode || 'guest',
    shippingMethod: shippingMethod === 'pickup' ? 'pickup' : 'delivery',
    shippingPayment: shippingPayment === 'on-delivery' ? 'on-delivery' : shippingMethod === 'pickup' ? 'none' : 'online',
    shippingDue: Number(shippingDue) || 0,
    paid: false,
    totalWeight: totalWeight || 0,
    paymentMethod: method,
    status: method === 'pay-on-delivery' ? 'pay-on-delivery' : 'pending',
    createdAt: new Date().toISOString(),
  })

  await takeStock(order)
  await upsertCustomer({ email: customer.email, name: customer.name, phone: customer.phone })
  if (promoCode) { const p = await promosCol.get(String(promoCode).toUpperCase()); if (p) await promosCol.put({ ...p, usageCount: (p.usageCount || 0) + 1 }) }
  if (cartSessionId) await cartsCol.patch(String(cartSessionId), { converted: true })

  if (method === 'pay-on-delivery') {
    sendOrderConfirmationEmail(order)
    sendSms(order.customer.phone, `BuxTech: order #${order.id} confirmed. Total ₦${Number(order.total).toLocaleString('en-NG')} payable on delivery. Track: ${process.env.FRONTEND_URL || ''}/orders`)
  }

  res.status(201).json(order)
})

// PUT /api/orders/:id/status — admin updates an order's status
// (e.g. marking pay-on-delivery as paid, or moving it to shipped/delivered/cancelled)
router.put('/:id/status', requirePerm('orders'), async (req, res) => {
  const { status, trackingNumber } = req.body
  const allowed = ['pending', 'pay-on-delivery', 'paid', 'confirmed', 'processing', 'shipped', 'out-for-delivery', 'delivered', 'cancelled', 'returned', 'failed']
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' })
  }
  const extra = typeof trackingNumber === 'string' ? { trackingNumber: trackingNumber.trim() } : {}
  const order = await updateOrderStatus(req.params.id, status, extra)
  if (!order) return res.status(404).json({ error: 'Order not found' })
  if (['cancelled', 'returned'].includes(status)) await restoreStock(order)

  // Let the customer know about the statuses that matter to them
  if (['shipped', 'delivered', 'cancelled', 'paid'].includes(status)) {
    sendOrderStatusEmail(order, status)
  }

  res.json(order)
})

// PUT /api/orders/:id/tracking — admin sets/changes the tracking number only
router.put('/:id/tracking', requirePerm('orders'), async (req, res) => {
  const t = String(req.body.trackingNumber || '').trim()
  const order = await patchOrder(req.params.id, { trackingNumber: t }, t ? `Tracking number added: ${t}` : 'Tracking number removed')
  if (!order) return res.status(404).json({ error: 'Order not found' })
  res.json(order)
})

// PUT /api/orders/:id/seen — admin marks an order as reviewed
router.put('/:id/seen', requirePerm('orders'), async (req, res) => {
  const seen = req.body.seen !== false
  const order = await markOrderSeen(req.params.id, seen)
  if (!order) return res.status(404).json({ error: 'Order not found' })
  res.json(order)
})

// POST /api/orders/:id/cancel — customer cancels before it ships
router.post('/:id/cancel', async (req, res) => {
  const order = await getOrder(req.params.id)
  if (!order) return res.status(404).json({ error: 'Order not found' })
  if (!['pending', 'pay-on-delivery', 'paid', 'confirmed', 'processing'].includes(order.status)) {
    return res.status(400).json({ error: 'This order has already shipped and can no longer be cancelled. Please request a return instead.' })
  }
  const updated = await updateOrderStatus(order.id, 'cancelled')
  await restoreStock(order)
  sendOrderStatusEmail(updated, 'cancelled')
  res.json(updated)
})

// POST /api/orders/:id/return — customer requests a return (team follows up by email/phone)
router.post('/:id/return', async (req, res) => {
  const order = await getOrder(req.params.id)
  if (!order) return res.status(404).json({ error: 'Order not found' })
  if (order.status !== 'delivered') return res.status(400).json({ error: 'Returns can only be requested after delivery.' })
  if (order.returnRequest) return res.status(400).json({ error: 'A return has already been requested for this order.' })
  const updated = await patchOrder(order.id, { returnRequested: true, returnRequest: { status: 'requested', reason: String(req.body.reason || 'No reason given'), requestedAt: new Date().toISOString() } }, `Return requested — ${req.body.reason || 'no reason given'}`)
  res.json(updated)
})

// GET /api/orders/:id
router.get('/:id', async (req, res) => {
  const order = await getOrder(req.params.id)
  if (!order) return res.status(404).json({ error: 'Order not found' })
  res.json(order)
})

export default router
