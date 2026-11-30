import { useMemo, useState } from 'react'
import { naira } from '../lib/config.js'
import { api } from '../admin/api.js'
import ImageUploader from '../components/ImageUploader.jsx'
import { Badge, Btn, Card, Empty, Field, Loading, MediaUploader, Modal, PageHeader, Toggle, inputCls, useAdmin, useLoad } from '../admin/ui.jsx'

const blank = { name: '', brand: '', category: '', sub: '', description: '', price: '', discountPrice: '', stock: 0, weight: '', warranty: '12 months', sku: '', keyFeatures: '', keywords: '', featured: false, images: [], video: '', flags: { isNew: false, flashSale: false, bestSeller: false, outOfStock: false } }

function ProductForm({ product, cats, onClose, onSaved }) {
  const { toast } = useAdmin()
  const [f, setF] = useState(product ? { ...blank, ...product, discountPrice: product.discountPrice || '', weight: product.weight ?? '', keyFeatures: (product.keyFeatures || []).join('\n'), keywords: (product.keywords || []).join(', '), flags: { ...blank.flags, ...(product.flags || {}) }, images: product.images || [] } : { ...blank, category: cats[0]?.slug || '' })
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))
  const subs = cats.find((c) => c.slug === f.category)?.subs || []
  const invalidDiscount = f.discountPrice !== '' && Number(f.discountPrice) >= Number(f.price)

  async function save(e) {
    e.preventDefault()
    if (invalidDiscount) return toast('The discount price must be lower than the price', 'err')
    setBusy(true)
    try {
      const body = { ...f, price: Number(f.price), stock: Number(f.stock) || 0 }
      const saved = product ? await api(`/api/products/${product.id}`, { method: 'PUT', body }) : await api('/api/products', { method: 'POST', body })
      toast(product ? 'Product updated' : 'Product added'); onSaved(saved)
    } catch (err) { toast(err.message, 'err') }
    setBusy(false)
  }

  return (
    <Modal title={product ? 'Edit product' : 'Add product'} onClose={onClose} wide>
      <form onSubmit={save} className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Product name *" className="sm:col-span-2"><input required className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} /></Field>
          <Field label="Category *"><select required className={inputCls} value={f.category} onChange={(e) => { set('category', e.target.value); set('sub', '') }}>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></Field>
          <Field label="Sub-category"><select className={inputCls} value={f.sub} onChange={(e) => set('sub', e.target.value)} disabled={!subs.length}><option value="">{subs.length ? '— none —' : 'No sub-categories'}</option>{subs.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</select></Field>
          <Field label="Brand"><input className={inputCls} value={f.brand} onChange={(e) => set('brand', e.target.value)} /></Field>
          <Field label="SKU"><input className={inputCls} value={f.sku} onChange={(e) => set('sku', e.target.value)} /></Field>
          <Field label="Price (₦) *"><input required type="number" min="0" className={inputCls} value={f.price} onChange={(e) => set('price', e.target.value)} /></Field>
          <Field label="Discount price (₦)" hint={invalidDiscount ? '⚠ Must be lower than the price' : 'Optional — shows the old price crossed out'}><input type="number" min="0" className={inputCls} value={f.discountPrice} onChange={(e) => set('discountPrice', e.target.value)} /></Field>
          <Field label="Stock quantity"><input type="number" min="0" className={inputCls} value={f.stock} onChange={(e) => set('stock', e.target.value)} /></Field>
          <Field label="Weight (kg)" hint="Used to calculate shipping"><input type="number" min="0" step="0.1" className={inputCls} value={f.weight} onChange={(e) => set('weight', e.target.value)} /></Field>
          <Field label="Warranty period"><input className={inputCls} value={f.warranty} onChange={(e) => set('warranty', e.target.value)} placeholder="e.g. 12 months" /></Field>
          <Field label="Search keywords" hint="comma separated"><input className={inputCls} value={f.keywords} onChange={(e) => set('keywords', e.target.value)} /></Field>
        </div>
        <Field label="Description"><textarea rows={4} className={inputCls} value={f.description} onChange={(e) => set('description', e.target.value)} /></Field>
        <Field label="Key features" hint="One per line"><textarea rows={3} className={inputCls} value={f.keyFeatures} onChange={(e) => set('keyFeatures', e.target.value)} /></Field>

        <ImageUploader images={f.images} onChange={(imgs) => set('images', imgs)} />
        <MediaUploader kind="video" label="Product video (MP4) — shown on the product page" value={f.video} onChange={(v) => set('video', v)} />

        <div>
          <div className="text-xs text-muted mb-2">Labels</div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Toggle label="New" checked={f.flags.isNew} onChange={(v) => set('flags', { ...f.flags, isNew: v })} />
            <Toggle label="Flash Sale" hint="Shown in the Home flash sale" checked={f.flags.flashSale} onChange={(v) => set('flags', { ...f.flags, flashSale: v })} />
            <Toggle label="Best Seller" checked={f.flags.bestSeller} onChange={(v) => set('flags', { ...f.flags, bestSeller: v })} />
            <Toggle label="Out of Stock" hint="Shows as unavailable even if stock > 0" checked={f.flags.outOfStock} onChange={(v) => set('flags', { ...f.flags, outOfStock: v })} />
            <Toggle label="Featured on landing page" checked={f.featured} onChange={(v) => set('featured', v)} />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2"><Btn onClick={onClose}>Cancel</Btn><Btn variant="primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</Btn></div>
      </form>
    </Modal>
  )
}

export default function AdminProducts() {
  const { toast } = useAdmin()
  const { data, setData, loading, error } = useLoad('/api/admin/products')
  const cats = useLoad('/api/admin/categories')
  const [q, setQ] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [editing, setEditing] = useState(null) // product | 'new'

  const list = useMemo(() => (data || []).filter((p) => (catFilter === 'all' || p.category === catFilter) && (!q || `${p.name} ${p.brand} ${p.sku}`.toLowerCase().includes(q.toLowerCase()))), [data, q, catFilter])
  const catName = (s) => cats.data?.find((c) => c.slug === s)?.name || s

  async function remove(p) {
    if (!confirm(`Delete “${p.name}”? This can’t be undone.`)) return
    try { await api(`/api/products/${p.id}`, { method: 'DELETE' }); setData((d) => d.filter((x) => x.id !== p.id)); toast('Product deleted') } catch (e) { toast(e.message, 'err') }
  }
  const saved = (p) => { setData((d) => (d.some((x) => x.id === p.id) ? d.map((x) => (x.id === p.id ? p : x)) : [p, ...d])); setEditing(null) }

  return (
    <>
      <PageHeader title="PRODUCTS" sub={`${(data || []).length} products`}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" aria-label="Search products" className={`${inputCls} !w-56`} />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} aria-label="Filter by category" className={`${inputCls} !w-44`}><option value="all">All categories</option>{(cats.data || []).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <Btn variant="primary" onClick={() => setEditing('new')} disabled={!cats.data?.length}>+ Add product</Btn>
      </PageHeader>
      <Loading loading={loading || cats.loading} error={error || cats.error}>
        {list.length === 0 ? <Empty>No products found.</Empty> : (
          <Card className="!p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[820px]">
              <thead className="text-muted text-xs text-left"><tr className="border-b border-border"><th className="p-3">Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Labels</th><th /></tr></thead>
              <tbody>{list.map((p) => {
                const disc = p.discountPrice > 0 && p.discountPrice < p.price
                return (
                  <tr key={p.id} className="border-t border-border">
                    <td className="p-3"><div className="flex items-center gap-3">{p.images?.[0] ? <img src={p.images[0]} alt="" className="w-11 h-11 rounded object-cover border border-border" /> : <div className="w-11 h-11 rounded bg-base border border-border flex items-center justify-center text-muted text-xs">IMG</div>}<div className="min-w-0"><div className="text-ink truncate max-w-[280px]">{p.name}</div><div className="text-xs text-muted">{p.brand} {p.video && '· 🎬 video'}</div></div></div></td>
                    <td className="text-muted">{catName(p.category)}{p.sub && <div className="text-xs">{p.sub.replace(/-/g, ' ')}</div>}</td>
                    <td className="font-mono-price">{disc ? <><span className="text-cyan">{naira(p.discountPrice)}</span><div className="text-xs text-muted line-through">{naira(p.price)}</div></> : <span className="text-ink">{naira(p.price)}</span>}</td>
                    <td className={p.stock === 0 || p.flags?.outOfStock ? 'text-red-400' : p.stock <= 5 ? 'text-amber-400' : 'text-ink'}>{p.flags?.outOfStock ? 'Out (flag)' : p.stock}</td>
                    <td><div className="flex gap-1 flex-wrap">{p.flags?.isNew && <Badge tone="violet">New</Badge>}{p.flags?.flashSale && <Badge tone="amber">Flash</Badge>}{p.flags?.bestSeller && <Badge tone="cyan">Best</Badge>}</div></td>
                    <td className="text-right pr-3 whitespace-nowrap"><Btn onClick={() => setEditing(p)}>Edit</Btn> <Btn variant="danger" onClick={() => remove(p)}>Delete</Btn></td>
                  </tr>)
              })}</tbody>
            </table>
          </Card>
        )}
      </Loading>
      {editing && <ProductForm product={editing === 'new' ? null : editing} cats={cats.data || []} onClose={() => setEditing(null)} onSaved={saved} />}
    </>
  )
}
