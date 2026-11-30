import express from 'express'
import { collection } from '../lib/collection.js'

const router = express.Router()
const messages = collection('messages')

// POST /api/contact — follow-up form (and chat hand-offs). Stored for the admin portal.
router.post('/', async (req, res) => {
  const { name, email, message, topic, orderId } = req.body
  if (!name || !email || !message) return res.status(400).json({ error: 'Missing name, email, or message' })
  const saved = await messages.put({ name, email, message, topic: topic || 'General', orderId: orderId || '', status: 'open', createdAt: new Date().toISOString() })
  console.log('New contact message:', { id: saved.id, name, email })
  res.status(201).json({ received: true })
})

export default router
