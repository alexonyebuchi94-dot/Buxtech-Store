import express from 'express'
import bcrypt from 'bcryptjs'
import fetch from 'node-fetch'
import { nanoid } from 'nanoid'
import { requireAdmin, requirePerm, signAdminToken, ROLES, areasFor, can } from '../middleware/auth.js'
import { collection } from '../lib/collection.js'
import { getSettings, saveSettings, getPaystackKeys, savePaystackKeys } from '../lib/settings.js'
import { getAllProducts, getProduct, adjustStock, updateProduct, resetToStarterCatalog } from '../data/productStore.js'
import { getAllOrders, getOrder, patchOrder, updateOrderStatus, isPaid } from '../data/orderStore.js'
import { getAllUsers } from '../data/userStore.js'
import { getAllReviews, updateReview, deleteReview } from '../data/reviewStore.js'
import { customersCol, promosCol, cartsCol, restoreStock } from '../lib/shop.js'

const router = express.Router()
const staffCol = collection('staff')
const categoriesCol = collection('categories')
const messagesCol = collection('messages')
const chatsCol = collection('chats')
const searchesCol = collection('searches')
const paymentsCol = collection('payments')

// ---------- Staff login ----------
export async function bootstrapStaff() {
  if ((await staffCol.all()).length > 0 || !process.env.ADMIN_PASSWORD) return
  const username = (process.env.ADMIN_USERNAME || 'admin').toLowerCase()
  await staffCol.put({ id: 'owner', username, name: 'Owner', role: 'Super Admin', active: true, passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10), createdAt: new Date().toISOString() })
  console.log(`[admin] Created Super Admin "${username}" from ADMIN_PASSWORD`)
}

// The storefront mentions REKDOT10 / WELCOME5 — create them once so those codes work from day one.
export async function seedPromosIfEmpty() {
  if ((await promosCol.all()).length > 0) return
  const base = { type: 'percent', minOrder: 0, expiresAt: '', usageLimit: 0, active: true, usageCount: 0, createdAt: new Date().toISOString() }
  await promosCol.put({ ...base, id: 'REKDOT10', code: 'REKDOT10', value: 10 })
  await promosCol.put({ ...base, id: 'WELCOME5', code: 'WELCOME5', value: 5 })
}

const attempts = new Map()
router.post('/login', async (req, res) => {
  const ip = req.ip
  const rec = attempts.get(ip) || { n: 0, t: Date.now() }
  if (Date.now() - rec.t > 10 * 60 * 1000) { rec.n = 0; rec.t = Date.now() }
  if (rec.n >= 8) return res.status(429).json({ error: 'Too many attempts. Try again in a few minutes.' })
  const username = String(req.body.username || '').trim().toLowerCase()
  const password = String(req.body.password || '')
  const staff = (await staffCol.all()).find((s) => s.username === username && s.active !== false)
  let ok = staff ? await bcrypt.compare(password, staff.passwordHash) : false
  let who = staff
  // Recovery path: the original ADMIN_PASSWORD always opens the owner account
  const ownerName = (process.env.ADMIN_USERNAME || 'admin').toLowerCase()
  if (!ok && process.env.ADMIN_PASSWORD && username === ownerName && password === process.env.ADMIN_PASSWORD) {
    ok = true
    who = staff?.role === 'Super Admin' ? staff : { id: 'owner', name: 'Owner', role: 'Super Admin', username }
  }
  if (!ok) { rec.n++; attempts.set(ip, rec); return res.status(401).json({ error: 'Incorrect username or password' }) }
  attempts.delete(ip)
  if (who.id && who.id !== 'owner') await staffCol.patch(who.id, { lastLogin: new Date().toISOString() })
  res.json({ token: signAdminToken(who), user: { id: who.id, name: who.name, username: who.username, role: who.role, areas: areasFor(who.role) } })
})
router.get('/me', requireAdmin, (req, res) => res.json({ user: { ...req.admin, areas: areasFor(req.admin.role) } }))

// ---------- Staff accounts (Super Admin) ----------
const pubStaff = ({ passwordHash, ...s }) => s
router.get('/staff', requirePerm('staff'), async (req, res) => res.json((await staffCol.all()).map(pubStaff)))
router.post('/staff', requirePerm('staff'), async (req, res) => {
  const { username, name, role, password } = req.body
  if (!username || !name || !password || password.length < 6) return res.status(400).json({ error: 'Username, name and a password of 6+ characters are required' })
  if (!ROLES.includes(role)) return res.status(400).json({ error: 'Invalid role' })
  if ((await staffCol.all()).some((s) => s.username === username.toLowerCase())) return res.status(400).json({ error: 'That username is taken' })
  const s = await staffCol.put({ username: username.toLowerCase().trim(), name, role, active: true, passwordHash: await bcrypt.hash(password, 10), createdAt: new Date().toISOString() })
  res.status(201).json(pubStaff(s))
})
router.put('/staff/:id', requirePerm('staff'), async (req, res) => {
  const cur = await staffCol.get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Not found' })
  const ch = {}
  if (req.body.name) ch.name = req.body.name
  if (req.body.role && ROLES.includes(req.body.role)) ch.role = req.body.role
  if (typeof req.body.active === 'boolean') ch.active = req.body.active
  if (req.body.password) { if (req.body.password.length < 6) return res.status(400).json({ error: 'Password must be 6+ characters' }); ch.passwordHash = await bcrypt.hash(req.body.password, 10) }
  const all = await staffCol.all()
  const supers = all.filter((s) => s.role === 'Super Admin' && s.active !== false && s.id !== cur.id)
  if (cur.role === 'Super Admin' && supers.length === 0 && ((ch.role && ch.role !== 'Super Admin') || ch.active === false)) return res.status(400).json({ error: 'You need at least one active Super Admin' })
  res.json(pubStaff(await staffCol.patch(cur.id, ch)))
})
router.delete('/staff/:id', requirePerm('staff'), async (req, res) => {
  const cur = await staffCol.get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Not found' })
  const supers = (await staffCol.all()).filter((s) => s.role === 'Super Admin' && s.id !== cur.id)
  if (cur.role === 'Super Admin' && supers.length === 0) return res.status(400).json({ error: 'You can’t delete the last Super Admin' })
  await staffCol.remove(cur.id)
  res.json({ deleted: true })
})

// ---------- Dashboard ----------
const dayKey = (iso) => new Date(new Date(iso).getTime() + 3600000).toISOString().slice(0, 10) // Lagos (WAT)
const isSale = (o) => !['cancelled', 'failed', 'returned'].includes(o.status) && (o.paymentMethod === 'pay-on-delivery' || isPaid(o))
router.get('/dashboard', requirePerm('dashboard'), async (req, res) => {
  const [orders, products, settings, users] = await Promise.all([getAllOrders(), getAllProducts(), getSettings(), getAllUsers()])
  const now = new Date()
  const today = dayKey(now.toISOString())
  const days = [...Array(14)].map((_, i) => dayKey(new Date(now.getTime() - (13 - i) * 86400000).toISOString()))
  const byDay = Object.fromEntries(days.map((d) => [d, { date: d, sales: 0, orders: 0 }]))
  let todaySum = 0, weekSum = 0, monthSum = 0
  const weekStart = days[7]
  for (const o of orders) {
    if (!isSale(o)) continue
    const d = dayKey(o.createdAt)
    if (byDay[d]) { byDay[d].sales += o.total || 0; byDay[d].orders++ }
    if (d === today) todaySum += o.total || 0
    if (d >= weekStart) weekSum += o.total || 0
    if (d.slice(0, 7) === today.slice(0, 7)) monthSum += o.total || 0
  }
  const emails = new Set([...orders.map((o) => o.customer?.email?.toLowerCase()), ...users.map((u) => u.email)].filter(Boolean))
  const th = settings.inventory.lowStockThreshold
  res.json({
    sales: { today: todaySum, week: weekSum, month: monthSum },
    totalOrders: orders.length, totalCustomers: emails.size,
    pendingOrders: orders.filter((o) => ['pending', 'pay-on-delivery', 'paid', 'confirmed'].includes(o.status)).length,
    openReturns: orders.filter((o) => o.returnRequest?.status === 'requested').length,
    lowStock: products.filter((p) => (p.stock || 0) <= th).map((p) => ({ id: p.id, name: p.name, stock: p.stock || 0 })).sort((a, b) => a.stock - b.stock),
    lowStockThreshold: th,
    recentOrders: orders.slice(0, 8),
    chart: days.map((d) => byDay[d]),
  })
})

// ---------- Products (admin list, restock, reset) ----------
const anyOf = (...areas) => (req, res, next) => requireAdmin(req, res, () => (areas.some((a) => can(req.admin.role, a)) ? next() : res.status(403).json({ error: 'Not allowed for your role' })))
router.get('/products', anyOf('products', 'inventory'), async (req, res) => res.json(await getAllProducts()))
router.post('/products/:id/restock', requirePerm('inventory'), async (req, res) => {
  const p = await getProduct(req.params.id)
  if (!p) return res.status(404).json({ error: 'Product not found' })
  const qty = Number(req.body.qty)
  const updated = Number.isFinite(Number(req.body.set)) && req.body.set !== '' && req.body.set != null ? await updateProduct(p.id, { stock: Math.max(0, Number(req.body.set)) }) : await adjustStock(p.id, Math.max(0, qty || 0))
  res.json(updated)
})
router.post('/products-reset-starter', requirePerm('settings'), async (req, res) => { await resetToStarterCatalog(); res.json({ ok: true }) })

// ---------- Categories ----------
router.get('/categories', requirePerm('categories'), async (req, res) => res.json((await categoriesCol.all()).sort((a, b) => (a.order || 0) - (b.order || 0))))
const slugify = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const cleanCat = (b) => ({ name: String(b.name || '').trim(), image: b.image || '', order: Number(b.order) || 0, subs: (b.subs || []).filter((s) => s?.name).map((s) => ({ slug: s.slug || slugify(s.name), name: s.name.trim() })) })
router.post('/categories', requirePerm('categories'), async (req, res) => {
  const c = cleanCat(req.body)
  if (!c.name) return res.status(400).json({ error: 'Category name is required' })
  const slug = slugify(req.body.slug || c.name)
  if (await categoriesCol.get(slug)) return res.status(400).json({ error: 'A category with that name already exists' })
  res.status(201).json(await categoriesCol.put({ ...c, id: slug, slug }))
})
router.put('/categories/:id', requirePerm('categories'), async (req, res) => {
  const cur = await categoriesCol.get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Not found' })
  res.json(await categoriesCol.put({ ...cur, ...cleanCat({ ...cur, ...req.body }), id: cur.id, slug: cur.slug }))
})
router.delete('/categories/:id', requirePerm('categories'), async (req, res) => {
  const used = (await getAllProducts()).filter((p) => p.category === req.params.id).length
  if (used && req.query.force !== '1') return res.status(409).json({ error: `${used} product(s) use this category. Move or delete them first.` })
  res.json({ deleted: await categoriesCol.remove(req.params.id) })
})

// ---------- Orders: returns & refunds ----------
router.post('/orders/:id/return', requirePerm('orders'), async (req, res) => {
  const order = await getOrder(req.params.id)
  if (!order?.returnRequest) return res.status(404).json({ error: 'No return request on this order' })
  const action = req.body.action
  const rr = { ...order.returnRequest, note: req.body.note || order.returnRequest.note || '', resolvedAt: new Date().toISOString() }
  if (action === 'approve') rr.status = 'approved'
  else if (action === 'reject') rr.status = 'rejected'
  else if (action === 'received') rr.status = 'received'
  else return res.status(400).json({ error: 'Unknown action' })
  let updated = await patchOrder(order.id, { returnRequest: rr }, `Return ${rr.status}${rr.note ? ` — ${rr.note}` : ''}`)
  if (action === 'received') { updated = await updateOrderStatus(order.id, 'returned'); await restoreStock(order) }
  res.json(updated)
})
router.post('/orders/:id/refund', requirePerm('orders'), async (req, res) => {
  const order = await getOrder(req.params.id)
  if (!order) return res.status(404).json({ error: 'Order not found' })
  const amount = Math.min(Number(req.body.amount) || order.total, order.total)
  let via = 'manual'
  if (req.body.viaPaystack && order.paystackReference) {
    const keys = await getPaystackKeys()
    const r = await fetch('https://api.paystack.co/refund', { method: 'POST', headers: { Authorization: `Bearer ${keys.secretKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ transaction: order.paystackReference, amount: Math.round(amount * 100) }) }).then((x) => x.json()).catch(() => null)
    if (!r?.status) return res.status(502).json({ error: r?.message || 'Paystack refund failed — you can still mark it as refunded manually.' })
    via = 'paystack'
  }
  const refund = { amount, via, note: req.body.note || '', at: new Date().toISOString() }
  const rr = order.returnRequest ? { ...order.returnRequest, status: 'refunded' } : order.returnRequest
  res.json(await patchOrder(order.id, { refund, returnRequest: rr }, `Refund of ₦${amount.toLocaleString('en-NG')} issued (${via})`))
})

// ---------- Settings (shipping / content / store / reviews / inventory) ----------
const SECTION_PERM = { shipping: 'shipping', content: 'content', store: 'settings', reviews: 'reviews', inventory: 'inventory' }
router.get('/settings', requireAdmin, async (req, res) => res.json(await getSettings()))
router.put('/settings/:section', (req, res, next) => (SECTION_PERM[req.params.section] ? requirePerm(SECTION_PERM[req.params.section])(req, res, next) : res.status(404).json({ error: 'Unknown section' })), async (req, res) => {
  const section = req.params.section
  const cur = await getSettings()
  const body = req.body
  if (section === 'shipping') {
    const n = (v, d) => (Number.isFinite(Number(v)) && v !== '' ? Number(v) : d)
    const f = body.fees || {}
    body.fees = { lagos: n(f.lagos, cur.shipping.fees.lagos), abuja: n(f.abuja, cur.shipping.fees.abuja), portHarcourt: n(f.portHarcourt, cur.shipping.fees.portHarcourt), kano: n(f.kano, cur.shipping.fees.kano), other: n(f.other, cur.shipping.fees.other) }
    body.freeOver = n(body.freeOver, cur.shipping.freeOver)
    body.freeKg = n(body.freeKg, cur.shipping.freeKg); body.perKg = n(body.perKg, cur.shipping.perKg)
  }
  if (section === 'inventory') body.lowStockThreshold = Math.max(0, Number(body.lowStockThreshold) || 0)
  res.json(await saveSettings({ [section]: body }))
})

// ---------- Customers ----------
router.get('/customers', requirePerm('customers'), async (req, res) => {
  const [orders, users, saved] = await Promise.all([getAllOrders(), getAllUsers(), customersCol.all()])
  const map = new Map()
  const get = (email) => { const k = email.toLowerCase(); if (!map.has(k)) map.set(k, { email: k, name: '', phone: '', registered: false, orders: [], totalSpent: 0, blocked: false }); return map.get(k) }
  for (const u of users) { const c = get(u.email); c.name = u.name; c.registered = true; c.joined = u.createdAt }
  for (const o of orders) {
    if (!o.customer?.email) continue
    const c = get(o.customer.email)
    c.name = c.name || o.customer.name; c.phone = o.customer.phone || c.phone
    c.orders.push({ id: o.id, total: o.total, status: o.status, createdAt: o.createdAt })
    if (isSale(o)) c.totalSpent += o.total || 0
  }
  for (const s of saved) if (map.has(s.id)) Object.assign(map.get(s.id), { blocked: !!s.blocked, phone: map.get(s.id).phone || s.phone })
  res.json([...map.values()].sort((a, b) => b.totalSpent - a.totalSpent))
})
router.post('/customers/block', requirePerm('customers'), async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim()
  if (!email) return res.status(400).json({ error: 'email required' })
  const cur = (await customersCol.get(email)) || { id: email, email, createdAt: new Date().toISOString() }
  res.json(await customersCol.put({ ...cur, blocked: !!req.body.blocked }))
})

// ---------- Payments & Paystack keys ----------
router.get('/payments', requirePerm('payments'), async (req, res) => {
  const [orders, stored] = await Promise.all([getAllOrders(), paymentsCol.all()])
  const byRef = Object.fromEntries(stored.map((p) => [p.reference, p]))
  const rows = orders.filter((o) => o.paymentMethod === 'paystack' && o.paystackReference).map((o) => {
    const s = byRef[o.paystackReference]
    const status = s?.status || (isPaid(o) ? 'success' : o.status === 'failed' ? 'failed' : 'pending')
    return { reference: o.paystackReference, orderId: o.id, customer: o.customer?.name, email: o.customer?.email, amount: o.total - (o.shippingPayment === 'on-delivery' ? o.shippingDue || 0 : 0), channel: s?.channel || o.paymentChannel || '', status, at: s?.paidAt || o.createdAt, gateway: s?.gateway || '' }
  })
  res.json(rows)
})
router.get('/payments/live', requirePerm('payments'), async (req, res) => {
  const keys = await getPaystackKeys()
  if (!keys.secretKey) return res.status(400).json({ error: 'Add your Paystack secret key first' })
  const r = await fetch('https://api.paystack.co/transaction?perPage=100', { headers: { Authorization: `Bearer ${keys.secretKey}` } }).then((x) => x.json()).catch(() => null)
  if (!r?.status) return res.status(502).json({ error: r?.message || 'Could not reach Paystack' })
  res.json(r.data.map((t) => ({ reference: t.reference, orderId: t.metadata?.orderId || '', email: t.customer?.email, amount: t.amount / 100, channel: t.channel, status: t.status, at: t.paid_at || t.created_at, gateway: t.gateway_response })))
})
const mask = (k) => (k ? `${k.slice(0, 7)}••••••••${k.slice(-4)}` : '')
router.get('/paystack-keys', requirePerm('keys'), async (req, res) => { const k = await getPaystackKeys(); res.json({ publicKey: k.publicKey, secretKeyMasked: mask(k.secretKey), hasSecret: !!k.secretKey, fromPortal: k.fromPortal }) })
router.put('/paystack-keys', requirePerm('keys'), async (req, res) => {
  const { publicKey, secretKey } = req.body
  if (secretKey && !/^sk_(test|live)_/.test(secretKey)) return res.status(400).json({ error: 'A Paystack secret key starts with sk_test_ or sk_live_' })
  if (publicKey && !/^pk_(test|live)_/.test(publicKey)) return res.status(400).json({ error: 'A Paystack public key starts with pk_test_ or pk_live_' })
  await savePaystackKeys({ publicKey, secretKey })
  const k = await getPaystackKeys()
  res.json({ publicKey: k.publicKey, secretKeyMasked: mask(k.secretKey), hasSecret: !!k.secretKey, fromPortal: k.fromPortal })
})

// ---------- Reviews ----------
router.get('/reviews', requirePerm('reviews'), async (req, res) => {
  const [reviews, products] = await Promise.all([getAllReviews(), getAllProducts()])
  const name = Object.fromEntries(products.map((p) => [p.id, p.name]))
  res.json(reviews.map((r) => ({ ...r, status: r.status || 'approved', productName: name[r.productId] || r.productId })))
})
router.put('/reviews/:id', requirePerm('reviews'), async (req, res) => {
  const ch = {}
  if (['approved', 'rejected', 'pending'].includes(req.body.status)) ch.status = req.body.status
  if (typeof req.body.reply === 'string') { ch.reply = req.body.reply.trim(); ch.replyAt = ch.reply ? new Date().toISOString() : '' }
  const r = await updateReview(req.params.id, ch)
  if (!r) return res.status(404).json({ error: 'Review not found' })
  res.json(r)
})
router.delete('/reviews/:id', requirePerm('reviews'), async (req, res) => res.json({ deleted: await deleteReview(req.params.id) }))

// ---------- Promo codes ----------
router.get('/promos', requirePerm('promos'), async (req, res) => res.json((await promosCol.all()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))))
const cleanPromo = (b) => ({ type: ['percent', 'fixed', 'freeship'].includes(b.type) ? b.type : 'percent', value: Number(b.value) || 0, minOrder: Number(b.minOrder) || 0, expiresAt: b.expiresAt || '', usageLimit: Number(b.usageLimit) || 0, active: b.active !== false })
router.post('/promos', requirePerm('promos'), async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase().replace(/\s+/g, '')
  if (!code) return res.status(400).json({ error: 'Code is required' })
  if (await promosCol.get(code)) return res.status(400).json({ error: 'That code already exists' })
  const p = cleanPromo(req.body)
  if (p.type === 'percent' && (p.value <= 0 || p.value > 100)) return res.status(400).json({ error: 'Percentage must be between 1 and 100' })
  if (p.type === 'fixed' && p.value <= 0) return res.status(400).json({ error: 'Enter the discount amount' })
  res.status(201).json(await promosCol.put({ ...p, id: code, code, usageCount: 0, createdAt: new Date().toISOString() }))
})
router.put('/promos/:code', requirePerm('promos'), async (req, res) => {
  const cur = await promosCol.get(req.params.code)
  if (!cur) return res.status(404).json({ error: 'Not found' })
  res.json(await promosCol.put({ ...cur, ...cleanPromo({ ...cur, ...req.body }), id: cur.id, code: cur.code, usageCount: cur.usageCount }))
})
router.delete('/promos/:code', requirePerm('promos'), async (req, res) => res.json({ deleted: await promosCol.remove(req.params.code) }))

// ---------- Customer service ----------
router.get('/messages', requirePerm('support'), async (req, res) => res.json((await messagesCol.all()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))))
router.put('/messages/:id', requirePerm('support'), async (req, res) => {
  const ch = {}
  if (['open', 'resolved'].includes(req.body.status)) { ch.status = req.body.status; ch.resolvedAt = ch.status === 'resolved' ? new Date().toISOString() : '' ; ch.resolvedBy = req.admin.name }
  if (typeof req.body.note === 'string') ch.note = req.body.note
  const m = await messagesCol.patch(req.params.id, ch)
  if (!m) return res.status(404).json({ error: 'Not found' })
  res.json(m)
})
router.get('/chats', requirePerm('support'), async (req, res) => res.json((await chatsCol.all()).map(({ messages, ...c }) => ({ ...c, count: messages.length, last: messages[messages.length - 1] })).sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))))
router.get('/chats/:id', requirePerm('support'), async (req, res) => {
  const c = await chatsCol.get(req.params.id)
  if (!c) return res.status(404).json({ error: 'Not found' })
  if (c.unread) await chatsCol.patch(c.id, { unread: false })
  res.json(c)
})
const chatAct = (fn) => [requirePerm('support'), async (req, res) => {
  const c = await chatsCol.get(req.params.id)
  if (!c) return res.status(404).json({ error: 'Not found' })
  const out = await fn(c, req)
  if (out?.error) return res.status(400).json(out)
  res.json(await chatsCol.put({ ...c, ...out, updatedAt: new Date().toISOString() }))
}]
router.post('/chats/:id/takeover', ...chatAct((c, req) => ({ status: 'human', takenBy: req.admin.name, messages: [...c.messages, { from: 'agent', text: `${req.admin.name} from Rekdot support has joined the chat.`, at: new Date().toISOString() }] })))
router.post('/chats/:id/reply', ...chatAct((c, req) => {
  const text = String(req.body.text || '').trim().slice(0, 1000)
  if (!text) return { error: 'Message is empty' }
  return { status: 'human', takenBy: c.takenBy || req.admin.name, messages: [...c.messages, { from: 'agent', text, at: new Date().toISOString() }] }
}))
router.post('/chats/:id/resolve', ...chatAct((c) => ({ status: 'resolved', messages: [...c.messages, { from: 'agent', text: 'This chat has been marked resolved. Start a new chat any time if you need more help.', at: new Date().toISOString() }] })))

// ---------- Analytics ----------
router.get('/analytics', requirePerm('analytics'), async (req, res) => {
  const [orders, searches, carts, products, settings] = await Promise.all([getAllOrders(), searchesCol.all(), cartsCol.all(), getAllProducts(), getSettings()])
  const sellers = {}
  for (const o of orders.filter(isSale)) for (const i of o.items || []) { const s = (sellers[i.id] ||= { id: i.id, name: i.name, qty: 0, revenue: 0 }); s.qty += i.qty; s.revenue += i.qty * i.price }
  const cutoff = Date.now() - settings.abandonedCartMinutes * 60000
  const abandoned = carts.filter((c) => !c.converted && c.items?.length && new Date(c.updatedAt).getTime() < cutoff).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  const lower = products.map((p) => ({ id: p.id, name: p.name }))
  res.json({
    bestSellers: Object.values(sellers).sort((a, b) => b.qty - a.qty).slice(0, 10),
    topSearches: searches.sort((a, b) => b.count - a.count).slice(0, 15).map((s) => ({ ...s, match: lower.find((p) => p.name.toLowerCase().includes(s.term))?.name || '' })),
    abandonedCarts: abandoned.slice(0, 50),
    abandonedValue: abandoned.reduce((a, c) => a + (c.subtotal || 0), 0),
  })
})

export default router
