import express from 'express'
import { nanoid } from 'nanoid'
import { getAllProducts } from '../data/productStore.js'
import { toPublicProducts } from '../lib/publicProduct.js'
import { collection } from '../lib/collection.js'
import { publicConfig } from '../lib/settings.js'
import { checkPromo, cartsCol } from '../lib/shop.js'

const router = express.Router()
const categoriesCol = collection('categories')
const searchesCol = collection('searches')
const chatsCol = collection('chats')

// GET /api/public/bootstrap — everything the storefront needs in one call
router.get('/bootstrap', async (req, res) => {
  const [products, cats, config] = await Promise.all([getAllProducts(), categoriesCol.all(), publicConfig()])
  res.json({
    products: await toPublicProducts(products),
    categories: cats.sort((a, b) => (a.order || 0) - (b.order || 0)),
    config,
  })
})

// POST /api/public/promo — validate a promo code against the cart subtotal
router.post('/promo', async (req, res) => {
  const r = await checkPromo(req.body.code, Number(req.body.subtotal) || 0)
  res.status(r.ok ? 200 : 400).json(r)
})

// Analytics beacons (best-effort)
router.post('/track/search', async (req, res) => {
  const term = String(req.body.q || '').trim().toLowerCase().slice(0, 60)
  if (term.length >= 2) {
    const cur = (await searchesCol.get(term)) || { id: term, term, count: 0 }
    await searchesCol.put({ ...cur, count: cur.count + 1, last: new Date().toISOString() })
  }
  res.json({ ok: true })
})
router.post('/track/cart', async (req, res) => {
  const { sid, items, subtotal, email } = req.body
  if (!sid) return res.status(400).json({ error: 'sid required' })
  const cur = (await cartsCol.get(String(sid))) || { id: String(sid), createdAt: new Date().toISOString() }
  if (!Array.isArray(items) || items.length === 0) { await cartsCol.remove(String(sid)); return res.json({ ok: true }) }
  await cartsCol.put({ ...cur, items: items.slice(0, 30).map((i) => ({ id: i.id, name: String(i.name).slice(0, 120), qty: Number(i.qty) || 1, price: Number(i.price) || 0 })), subtotal: Number(subtotal) || 0, email: email || cur.email || '', converted: false, updatedAt: new Date().toISOString() })
  res.json({ ok: true })
})

// ---- Live chat (AI transcript + human take-over) ----
const trim = (t) => String(t || '').slice(0, 1000)
router.post('/chat', async (req, res) => {
  const { id, name, email, messages = [], handoff } = req.body
  let chat = id ? await chatsCol.get(String(id)) : null
  if (!chat) chat = { id: nanoid(10), name: name || 'Website visitor', email: email || '', status: 'ai', messages: [], createdAt: new Date().toISOString(), unread: true }
  if (name) chat.name = name
  if (email) chat.email = email
  for (const m of messages.slice(0, 5)) {
    if (['user', 'bot'].includes(m.from) && trim(m.text)) chat.messages.push({ from: m.from, text: trim(m.text), at: new Date().toISOString() })
  }
  if (handoff && chat.status === 'ai') chat.status = 'human'
  if (messages.some((m) => m.from === 'user')) chat.unread = true
  chat.messages = chat.messages.slice(-300)
  chat.updatedAt = new Date().toISOString()
  await chatsCol.put(chat)
  res.json({ id: chat.id, status: chat.status, total: chat.messages.length })
})
router.get('/chat/:id', async (req, res) => {
  const chat = await chatsCol.get(req.params.id)
  if (!chat) return res.status(404).json({ error: 'Chat not found' })
  const after = Number(req.query.after) || 0
  res.json({ status: chat.status, total: chat.messages.length, messages: chat.messages.slice(after).filter((m) => m.from === 'agent') })
})

export default router
