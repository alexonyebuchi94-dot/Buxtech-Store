import { Link } from 'react-router-dom'
import { naira } from '../lib/config.js'
import { stageLabel } from '../lib/orders.js'
import { Card, PageHeader, Stat, Loading, useLoad, Badge, Btn, Empty } from '../admin/ui.jsx'
import { statusTone } from './admin/AdminOrders.jsx'

function SalesChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.sales))
  const W = 700, H = 220, pad = 28, bw = (W - pad * 2) / data.length
  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full min-w-[520px]" role="img" aria-label="Sales for the last 14 days">
        {[0, 0.5, 1].map((t) => <line key={t} x1={pad} x2={W - pad} y1={H - t * (H - 20)} y2={H - t * (H - 20)} stroke="rgb(var(--c-border))" strokeDasharray="3 4" />)}
        {data.map((d, i) => {
          const h = (d.sales / max) * (H - 20)
          return (
            <g key={d.date}>
              <rect x={pad + i * bw + 5} y={H - h} width={bw - 10} height={Math.max(h, 1)} rx="4" fill="rgb(var(--c-cyan))" opacity={d.sales ? 0.9 : 0.25}><title>{`${d.date}: ${naira(d.sales)} · ${d.orders} order(s)`}</title></rect>
              <text x={pad + i * bw + bw / 2} y={H + 16} textAnchor="middle" fontSize="10" fill="rgb(var(--c-muted))">{d.date.slice(8)}</text>
            </g>
          )
        })}
        <text x={pad} y="12" fontSize="10" fill="rgb(var(--c-muted))">{naira(max)}</text>
      </svg>
    </div>
  )
}

export default function AdminDashboard() {
  const { data: d, loading, error } = useLoad('/api/admin/dashboard')
  return (
    <>
      <PageHeader title="DASHBOARD" sub="How your store is doing right now" />
      <Loading loading={loading} error={error}>
        {d && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <Stat label="Sales today" value={naira(d.sales.today)} />
              <Stat label="Sales this week" value={naira(d.sales.week)} sub="last 7 days" />
              <Stat label="Sales this month" value={naira(d.sales.month)} sub="month to date" />
              <Stat label="Total orders" value={d.totalOrders} sub={`${d.pendingOrders} need attention`} />
              <Stat label="Total customers" value={d.totalCustomers} />
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <h2 className="font-display text-lg text-ink mb-3">SALES · LAST 14 DAYS</h2>
                <SalesChart data={d.chart} />
              </Card>
              <Card>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display text-lg text-ink">LOW STOCK</h2><Badge tone={d.lowStock.length ? 'amber' : 'green'}>{d.lowStock.length ? `${d.lowStock.length} items` : 'all good'}</Badge>
                </div>
                {d.lowStock.length === 0 ? <p className="text-muted text-sm">Nothing is running low (alert at {d.lowStockThreshold} or fewer).</p> : (
                  <ul className="space-y-2 max-h-64 overflow-y-auto">
                    {d.lowStock.slice(0, 8).map((p) => (
                      <li key={p.id} className="flex justify-between gap-3 text-sm"><span className="text-ink truncate">{p.name}</span><span className={p.stock === 0 ? 'text-red-400' : 'text-amber-400'}>{p.stock === 0 ? 'Out' : `${p.stock} left`}</span></li>
                    ))}
                  </ul>
                )}
                <Link to="/admin/inventory" className="text-cyan text-sm hover:underline block mt-3">Manage inventory →</Link>
              </Card>
            </div>

            {d.openReturns > 0 && <Card className="border-amber-400/40 flex items-center justify-between gap-3"><span className="text-amber-400 text-sm">{d.openReturns} return request(s) waiting for review</span><Link to="/admin/orders?filter=returns"><Btn variant="soft">Review</Btn></Link></Card>}

            <Card>
              <div className="flex items-center justify-between mb-3"><h2 className="font-display text-lg text-ink">RECENT ORDERS</h2><Link to="/admin/orders" className="text-cyan text-sm hover:underline">All orders →</Link></div>
              {d.recentOrders.length === 0 ? <Empty>No orders yet.</Empty> : (
                <div className="overflow-x-auto"><table className="w-full text-sm min-w-[560px]">
                  <thead className="text-muted text-xs text-left"><tr><th className="py-2">Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>{d.recentOrders.map((o) => (
                    <tr key={o.id} className="border-t border-border">
                      <td className="py-2.5"><Link to={`/admin/orders?open=${o.id}`} className="font-mono-price text-cyan hover:underline">#{o.id}</Link></td>
                      <td className="text-ink">{o.customer?.name}</td>
                      <td className="text-muted">{new Date(o.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}</td>
                      <td className="font-mono-price text-ink">{naira(o.total)}</td>
                      <td><Badge tone={statusTone(o.status)}>{stageLabel(o)}</Badge></td>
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
