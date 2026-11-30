import { useMemo, useState } from 'react'
import { naira } from '../../lib/config.js'
import { api } from '../../admin/api.js'
import { Badge, Btn, Card, Empty, Loading, Modal, PageHeader, inputCls, useAdmin, useLoad } from '../../admin/ui.jsx'

export default function AdminCustomers() {
  const { toast } = useAdmin()
  const { data, setData, loading, error } = useLoad('/api/admin/customers')
  const [q, setQ] = useState('')
  const [view, setView] = useState(null)
  const list = useMemo(() => (data || []).filter((c) => !q || `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q.toLowerCase())), [data, q])

  async function toggleBlock(c) {
    const next = !c.blocked
    if (next && !confirm(`Block ${c.name || c.email}? They won’t be able to log in or place orders.`)) return
    try { await api('/api/admin/customers/block', { method: 'POST', body: { email: c.email, blocked: next } }); setData((d) => d.map((x) => (x.email === c.email ? { ...x, blocked: next } : x))); setView((v) => (v ? { ...v, blocked: next } : v)); toast(next ? 'Customer blocked' : 'Customer unblocked') } catch (e) { toast(e.message, 'err') }
  }
  return (
    <>
      <PageHeader title="CUSTOMERS" sub={`${(data || []).length} customers`}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, phone…" aria-label="Search customers" className={`${inputCls} !w-64`} /></PageHeader>
      <Loading loading={loading} error={error}>
        {list.length === 0 ? <Empty>No customers yet.</Empty> : (
          <Card className="!p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead className="text-muted text-xs text-left"><tr className="border-b border-border"><th className="p-3">Customer</th><th>Phone</th><th>Orders</th><th>Total spent</th><th>Status</th><th /></tr></thead>
              <tbody>{list.map((c) => (
                <tr key={c.email} className="border-t border-border">
                  <td className="p-3"><div className="text-ink">{c.name || '—'}</div><div className="text-xs text-muted">{c.email}{c.registered ? ' · account' : ' · guest'}</div></td>
                  <td className="text-muted">{c.phone || '—'}</td><td className="text-ink">{c.orders.length}</td>
                  <td className="font-mono-price text-cyan">{naira(c.totalSpent)}</td>
                  <td>{c.blocked ? <Badge tone="red">Blocked</Badge> : <Badge tone="green">Active</Badge>}</td>
                  <td className="text-right pr-3 whitespace-nowrap"><Btn onClick={() => setView(c)}>History</Btn> <Btn variant={c.blocked ? 'soft' : 'danger'} onClick={() => toggleBlock(c)}>{c.blocked ? 'Unblock' : 'Block'}</Btn></td>
                </tr>))}</tbody>
            </table>
          </Card>
        )}
      </Loading>
      {view && (
        <Modal title={view.name || view.email} onClose={() => setView(null)}>
          <div className="text-sm text-muted mb-4">{view.email} · {view.phone || 'no phone'} · spent <span className="text-cyan font-mono-price">{naira(view.totalSpent)}</span></div>
          {view.orders.length === 0 ? <p className="text-muted text-sm">No orders.</p> : <ul className="space-y-2">{view.orders.map((o) => <li key={o.id} className="flex justify-between gap-3 text-sm border-b border-border pb-2"><span><span className="font-mono-price text-cyan">#{o.id}</span> <span className="text-muted">{new Date(o.createdAt).toLocaleDateString('en-NG')}</span></span><span><Badge>{o.status}</Badge> <span className="font-mono-price text-ink ml-2">{naira(o.total)}</span></span></li>)}</ul>}
          <div className="mt-4"><Btn variant={view.blocked ? 'soft' : 'danger'} onClick={() => toggleBlock(view)}>{view.blocked ? 'Unblock customer' : 'Block customer'}</Btn></div>
        </Modal>
      )}
    </>
  )
}
