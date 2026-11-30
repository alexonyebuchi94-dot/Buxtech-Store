import { collection } from './collection.js'
import { adjustStock } from '../data/productStore.js'
import { patchOrder } from '../data/orderStore.js'

export const customersCol = collection('customers')
export const promosCol = collection('promos')
export const cartsCol = collection('carts')

export async function isBlocked(email) {
  if (!email) return false
  return Boolean((await customersCol.get(email.toLowerCase().trim()))?.blocked)
}

export async function upsertCustomer({ email, name, phone }) {
  const id = email.toLowerCase().trim()
  const cur = (await customersCol.get(id)) || { id, email: id, blocked: false, createdAt: new Date().toISOString() }
  return customersCol.put({ ...cur, name: name || cur.name, phone: phone || cur.phone })
}

// Take stock when an order is placed; give it back (once) if it's cancelled or returned.
export async function takeStock(order) {
  for (const i of order.items || []) await adjustStock(i.id, -i.qty, i.qty)
}
export async function restoreStock(order) {
  if (order.stockRestored) return
  for (const i of order.items || []) await adjustStock(i.id, i.qty, -i.qty)
  await patchOrder(order.id, { stockRestored: true })
}

// Validate a promo for a given subtotal. Returns { ok, promo } or { ok:false, error }
export async function checkPromo(rawCode, subtotal = 0) {
  const code = String(rawCode || '').trim().toUpperCase()
  const p = code && (await promosCol.get(code))
  if (!p || !p.active) return { ok: false, error: 'That code isn’t valid' }
  if (p.expiresAt && new Date(p.expiresAt) < new Date()) return { ok: false, error: 'That code has expired' }
  if (p.usageLimit && (p.usageCount || 0) >= p.usageLimit) return { ok: false, error: 'That code has been fully used' }
  if (p.minOrder && subtotal < p.minOrder) return { ok: false, error: `Spend at least ₦${Number(p.minOrder).toLocaleString('en-NG')} to use this code` }
  const label = p.type === 'percent' ? `${p.value}% off your order` : p.type === 'fixed' ? `₦${Number(p.value).toLocaleString('en-NG')} off` : 'Free delivery'
  return { ok: true, promo: { code: p.code, type: p.type, value: p.value, minOrder: p.minOrder || 0, label } }
}
