import { getApprovedReviews } from '../data/reviewStore.js'

// Shape products the way the storefront expects them (discount → price/oldPrice, out-of-stock flag, live ratings).
export async function toPublicProducts(list) {
  const reviews = await getApprovedReviews()
  const agg = {}
  for (const r of reviews) { const a = (agg[r.productId] ||= { n: 0, sum: 0 }); a.n++; a.sum += r.rating }
  return list.map((p) => {
    const disc = p.discountPrice > 0 && p.discountPrice < p.price
    const a = agg[p.id] || { n: 0, sum: 0 }
    const baseN = p.reviewCount || 0
    const n = baseN + a.n
    const flags = p.flags || {}
    return {
      id: p.id, name: p.name, category: p.category, sub: p.sub || '', brand: p.brand || '',
      price: disc ? p.discountPrice : p.price, oldPrice: disc ? p.price : null,
      stock: flags.outOfStock ? 0 : p.stock || 0,
      rating: n ? ((p.rating || 0) * baseN + a.sum) / n : 0, reviewCount: n,
      createdAt: p.createdAt || new Date().toISOString(),
      popularity: (p.sold || 0) * 4 + (flags.bestSeller ? 10 : 0) + (p.featured ? 5 : 0),
      weight: p.weight ?? 0.5, description: p.description || '', keyFeatures: p.keyFeatures || [],
      warranty: p.warranty || '12 months', sku: p.sku || '', keywords: p.keywords || [],
      images: p.images || [], video: p.video || '', flags: { isNew: !!flags.isNew, flashSale: !!flags.flashSale, bestSeller: !!flags.bestSeller },
      featured: !!p.featured,
    }
  })
}
