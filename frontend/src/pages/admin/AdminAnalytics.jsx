import { naira } from '../../lib/config.js'
import { Card, Empty, Loading, PageHeader, Stat, useLoad } from '../../admin/ui.jsx'

const ago = (iso) => { const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago` }

export default function AdminAnalytics() {
  const { data: d, loading, error } = useLoad('/api/admin/analytics')
  return (
    <>
      <PageHeader title="Analytics" sub="What’s selling, what people look for, and carts left behind" />
      <Loading loading={loading} error={error}>
        {d && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-3 gap-4"><Stat label="Abandoned carts" value={d.abandonedCarts.length} tone="warn" /><Stat label="Value left behind" value={naira(d.abandonedValue)} tone="warn" /><Stat label="Top searches tracked" value={d.topSearches.length} /></div>
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <h2 className="font-display text-lg text-ink mb-3">Best selling products</h2>
                {d.bestSellers.length === 0 ? <Empty>No sales yet.</Empty> : <ol className="space-y-2.5">{d.bestSellers.map((p, i) => (
                  <li key={p.id} className="flex items-center gap-3 text-sm"><span className="w-6 h-6 rounded-full border border-border text-muted text-xs flex items-center justify-center">{i + 1}</span><span className="flex-1 text-ink truncate">{p.name}</span><span className="text-muted">{p.qty} sold</span><span className="font-mono-price text-cyan w-28 text-right">{naira(p.revenue)}</span></li>))}</ol>}
              </Card>
              <Card>
                <h2 className="font-display text-lg text-ink mb-3">Most searched</h2>
                {d.topSearches.length === 0 ? <Empty>No searches tracked yet.</Empty> : <ol className="space-y-2.5">{d.topSearches.map((s, i) => (
                  <li key={s.id} className="flex items-center gap-3 text-sm"><span className="w-6 h-6 rounded-full border border-border text-muted text-xs flex items-center justify-center">{i + 1}</span><span className="flex-1 min-w-0"><span className="text-ink">“{s.term}”</span>{s.match && <span className="block text-xs text-muted truncate">→ {s.match}</span>}</span><span className="text-cyan font-mono-price">{s.count}×</span></li>))}</ol>}
              </Card>
            </div>
            <Card>
              <h2 className="font-display text-lg text-ink mb-1">Abandoned carts</h2>
              <p className="text-xs text-muted mb-3">Carts with items, untouched for a while and not checked out. Customers with an email can be contacted.</p>
              {d.abandonedCarts.length === 0 ? <Empty>No abandoned carts. 🎉</Empty> : (
                <div className="overflow-x-auto"><table className="w-full text-sm min-w-[600px]">
                  <thead className="text-muted text-xs text-left"><tr className="border-b border-border"><th className="py-2">Items</th><th>Value</th><th>Customer</th><th>Last active</th></tr></thead>
                  <tbody>{d.abandonedCarts.map((c) => (
                    <tr key={c.id} className="border-t border-border align-top">
                      <td className="py-2.5 text-ink">{c.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}</td>
                      <td className="font-mono-price text-cyan whitespace-nowrap">{naira(c.subtotal)}</td>
                      <td>{c.email ? <a className="text-cyan hover:underline" href={`mailto:${c.email}?subject=${encodeURIComponent('You left something in your Rekdot cart')}&body=${encodeURIComponent('Hi! We saved your cart — use code REKDOT10 for 10% off if you complete your order today.')}`}>{c.email}</a> : <span className="text-muted">anonymous</span>}</td>
                      <td className="text-muted whitespace-nowrap">{ago(c.updatedAt)}</td>
                    </tr>))}</tbody>
                </table></div>
              )}
            </Card>
          </div>
        )}
      </Loading>
    </>
  )
}
