import express from 'express'
import { requirePerm } from '../middleware/auth.js'
import {
  getAllProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../data/productStore.js'

const router = express.Router()

// GET /api/products — list all, optionally filtered by ?category=
router.get('/', async (req, res) => {
  const { category } = req.query
  const all = await getAllProducts()
  const result = category ? all.filter((p) => p.category === category) : all
  res.json(result)
})

// POST /api/products — create a new product (admin only)
router.post('/', requirePerm('products'), async (req, res) => {
  const { name, category, price } = req.body
  if (!name || !category || price == null) {
    return res.status(400).json({ error: 'Missing required fields: name, category, price' })
  }
  const product = await createProduct(clean(req.body))
  res.status(201).json(product)
})

// Normalises the admin form into a product document
function clean(b) {
  const num = (v) => (v === '' || v == null ? null : Number(v))
  const out = {}
  if ('name' in b) out.name = String(b.name).trim()
  if ('category' in b) out.category = b.category
  if ('sub' in b) out.sub = b.sub || ''
  if ('brand' in b) out.brand = b.brand || ''
  if ('price' in b) out.price = Number(b.price)
  if ('discountPrice' in b) { const d = num(b.discountPrice); out.discountPrice = d && d > 0 ? d : null }
  if ('stock' in b) out.stock = Math.max(0, Number(b.stock) || 0)
  if ('images' in b) out.images = Array.isArray(b.images) ? b.images.filter(Boolean) : []
  if ('video' in b) out.video = b.video || ''
  if ('description' in b) out.description = b.description || ''
  if ('featured' in b) out.featured = Boolean(b.featured)
  if ('keywords' in b) out.keywords = parseKeywords(b.keywords)
  if ('weight' in b) out.weight = num(b.weight)
  if ('sku' in b) out.sku = b.sku || ''
  if ('warranty' in b) out.warranty = b.warranty || ''
  if ('keyFeatures' in b) out.keyFeatures = parseLines(b.keyFeatures)
  if ('flags' in b) out.flags = { isNew: !!b.flags?.isNew, flashSale: !!b.flags?.flashSale, bestSeller: !!b.flags?.bestSeller, outOfStock: !!b.flags?.outOfStock }
  return out
}

// Accepts either an array of keywords or a comma-separated string (from the admin form)
function parseKeywords(keywords) {
  if (Array.isArray(keywords)) return keywords.map((k) => k.trim()).filter(Boolean)
  if (typeof keywords === 'string') return keywords.split(',').map((k) => k.trim()).filter(Boolean)
  return []
}

// Accepts either an array of lines or a newline-separated string (key features, one per line)
function parseLines(value) {
  if (Array.isArray(value)) return value.map((v) => v.trim()).filter(Boolean)
  if (typeof value === 'string') return value.split('\n').map((v) => v.trim()).filter(Boolean)
  return []
}

// PUT /api/products/:id — update a product (admin only)
router.put('/:id', requirePerm('products'), async (req, res) => {
  const updated = await updateProduct(req.params.id, clean(req.body))
  if (!updated) return res.status(404).json({ error: 'Product not found' })
  res.json(updated)
})

// DELETE /api/products/:id — remove a product (admin only)
router.delete('/:id', requirePerm('products'), async (req, res) => {
  const deleted = await deleteProduct(req.params.id)
  if (!deleted) return res.status(404).json({ error: 'Product not found' })
  res.json({ deleted: true })
})

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  const product = await getProduct(req.params.id)
  if (!product) return res.status(404).json({ error: 'Product not found' })
  res.json(product)
})

export default router
