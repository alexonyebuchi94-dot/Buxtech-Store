import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { connectDB } from './lib/db.js'
import { seedProductsIfEmpty } from './data/productStore.js'
import adminRouter, { bootstrapStaff, seedPromosIfEmpty } from './routes/admin.js'
import publicRouter from './routes/public.js'
import productsRouter from './routes/products.js'
import ordersRouter from './routes/orders.js'
import paymentRouter from './routes/payment.js'
import contactRouter from './routes/contact.js'
import reviewsRouter from './routes/reviews.js'
import authRouter from './routes/auth.js'

const app = express()

app.use(cors())
app.use(express.json({ limit: '1mb' }))

app.get('/', (req, res) => {
  res.json({ status: 'BuxTech API is running' })
})

app.use('/api/products', productsRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/payment', paymentRouter)
app.use('/api/contact', contactRouter)
app.use('/api/reviews', reviewsRouter)
app.use('/api/auth', authRouter)
app.use('/api/public', publicRouter)
app.use('/api/admin', adminRouter)

const PORT = process.env.PORT || 5000

connectDB()
  .then(() => seedProductsIfEmpty())
  .then(() => bootstrapStaff())
  .then(() => seedPromosIfEmpty())
  .catch((err) => console.error('[startup] Product seeding failed:', err.message))
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`BuxTech backend running on port ${PORT}`)
    })
  })
