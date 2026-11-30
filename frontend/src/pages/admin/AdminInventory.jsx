import { useMemo, useState } from 'react'
import { api } from '../../admin/api.js'
import { Badge, Btn, Card, Empty, Loading, PageHeader, inputCls, useAdmin, useLoad } from '../../admin/ui.jsx'

export default function AdminInventory() {
  const { toast, user } = useAdmin()
  const { data, setData, loading, error } = useLoad('/api/admin/products')
  const settings = useLoad('/api/admin/settings')
  const [q, setQ] = useState('')
  const [only, setOnly] = useState('all')
  const [qty, setQty] = useState({})
  const th = settings.data?.inventory?.lowStockThreshold ?? 5
  const [thDraft, setThDraft] = useState(null)

  const list = useMemo(() => (data || []).filter((p) => (only === 'all' || (only === 'low' && p.stock <= th) || (only === 'out' && p.stock === 0)) && (!q || p.name.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => a.stock - b.stock), [data, q, only, th])
  const lowCount = (data || []).filter((p) => p.stock <= th).length

  async function restock(p, mode) {
    const n = Number(qty[p.id])
    if (!Number.isFinite(n) || n < 0 || qty[p.id] === undefined || qty[p.id] === '') return toast('Enter a quantity first', 'err')
    try {
      const u = await api(`/api/admin/products/${p.id}/restock`, { method: 'POST', body: mode === 'set' ? { set: n } : { qty: n } })
      setData((d) => d.map((x) => (x.id === p.id ? u : x))); setQty((s) => ({ ...s, [p.id]: '' })); toast(`${p.name}: now ${u.stock} in stock`)
    } catch (e) { toast(e.message, 'err') }
  }
  async function saveTh() {
    try { await api('/api/admin/settings/inventory', { method: 'PUT', body: { lowStockThreshold: Number(thDraft) } }); settings.reload(); setThDraft(null); toast('Alert level saved') } catch (e) { toast(e.message, 'err') }
  }

  return (
    <>
      <PageHeader title="INVENTORY" sub={`${lowCount} item(s) at or below the low-stock level (${th})`}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" aria-label="Search inventory" className={`${inputCls} !w-48`} />
        <select value={only} onChange={(e) => setOnly(e.target.value)} aria-label="Filter" className={`${inputCls} !w-40`}><option value="all">All items</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
      </PageHeader>
      {user.areas.includes('settings') || user.role !== 'Staff' ? (
        <Card className="mb-4 flex flex-wrap items-end gap-3"><div><div className="text-xs text-muted mb-1">Low-stock alert level (units)</div><input type="number" min="0" className={`${inputCls} !w-32`} value={thDraft ?? th} onChange={(e) => setThDraft(e.target.value)} /></div>{thDraft !== null && <Btn variant="primary" onClick={saveTh}>Save</Btn>}</Card>
      ) : null}
      <Loading loading={loading} error={error}>
        {list.length === 0 ? <Empty>Nothing to show.</Empty> : (
          <Card className="!p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead className="text-muted text-xs text-left"><tr className="border-b border-border"><th className="p-3">Product</th><th>In stock</th><th>Sold</th><th>Status</th><th>Restock</th></tr></thead>
              <tbody>{list.map((p) => (
                <tr key={p.id} className="border-t border-border">
                  <td className="p-3 text-ink">{p.name}<div className="text-xs text-muted">{p.sku}</div></td>
                  <td className="font-mono-price text-ink text-base">{p.stock}</td>
                  <td className="text-muted">{p.sold || 0}</td>
                  <td>{p.stock === 0 ? <Badge tone="red">Out of stock</Badge> : p.stock <= th ? <Badge tone="amber">Low stock</Badge> : <Badge tone="green">OK</Badge>}</td>
                  <td><div className="flex gap-2 items-center"><input type="number" min="0" placeholder="qty" aria-label={`Quantity for ${p.name}`} className={`${inputCls} !w-20`} value={qty[p.id] ?? ''} onChange={(e) => setQty({ ...qty, [p.id]: e.target.value })} /><Btn variant="soft" onClick={() => restock(p, 'add')}>+ Add</Btn><Btn onClick={() => restock(p, 'set')}>Set to</Btn></div></td>
                </tr>))}</tbody>
            </table>
          </Card>
        )}
      </Loading>
    </>
  )
}
