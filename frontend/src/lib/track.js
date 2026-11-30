import { API_BASE, DEMO } from './config.js'

// Best-effort analytics beacons (never block or break the store).
const post = (path, body) => { if (DEMO) return; fetch(`${API_BASE}/api/public${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => {}) }
export function sessionId() {
  try { let s = localStorage.getItem('bx_sid'); if (!s) { s = Math.random().toString(36).slice(2, 12); localStorage.setItem('bx_sid', s) } return s } catch { return 'anon' }
}
let searchTimer
export function trackSearch(q) {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { if (q && q.trim().length >= 2) post('/track/search', { q }) }, 900)
}
let cartTimer
export function trackCart(items, subtotal, email) {
  clearTimeout(cartTimer)
  cartTimer = setTimeout(() => post('/track/cart', { sid: sessionId(), items: items.map((i) => ({ id: i.id, name: i.name, qty: i.qty, price: i.price })), subtotal, email }), 4000)
}
