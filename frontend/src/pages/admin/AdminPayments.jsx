import { useMemo, useState } from 'react'
import { naira } from '../../lib/config.js'
import { api } from '../../admin/api.js'
import { Badge, Btn, Card, Empty, Field, Loading, PageHeader, Stat, inputCls, useAdmin, useLoad } from '../../admin/ui.jsx'

const tone = (s) => (s === 'success' ? 'green' : ['failed', 'abandoned', 'reversed'].includes(s) ? 'red' : 'amber')

function Keys() {
  const { toast } = useAdmin()
  const { data, loading, error, reload } = useLoad('/api/admin/paystack-keys')
  const [pk, setPk] = useState('')
  const [sk, setSk] = useState('')
  const [busy, setBusy] = useState(false)
  async function save(e) {
    e.preventDefault(); setBusy(true)
    try { await api('/api/admin/paystack-keys', { method: 'PUT', body: { publicKey: pk, secretKey: sk } }); setSk(''); setPk(''); reload(); toast('Paystack keys updated') } catch (x) { toast(x.message, 'err') }
    setBusy(false)
  }
  return (
    <Card className="mb-6">
      <h2 className="font-display text-lg text-ink mb-1">PAYSTACK KEYS</h2>
      <p className="text-xs text-muted mb-4">Keys saved here override the ones set on the server. Use <span className="text-ink">sk_live_…</span> / <span className="text-ink">pk_live_…</span> to take real payments.</p>
      <Loading loading={loading} error={error}>
        {data && (
          <form onSubmit={save} className="grid md:grid-cols-2 gap-4">
            <Field label="Public key" hint={data.publicKey ? `Current: ${data.publicKey}` : 'Not set'}><input className={inputCls} value={pk} onChange={(e) => setPk(e.target.value)} placeholder="pk_live_…" autoComplete="off" /></Field>
            <Field label="Secret key" hint={data.hasSecret ? `Current: ${data.secretKeyMasked}${data.fromPortal ? '' : ' (from server settings)'}` : 'Not set — online payments won’t work yet'}><input type="password" className={inputCls} value={sk} onChange={(e) => setSk(e.target.value)} placeholder="sk_live_…" autoComplete="new-password" /></Field>
            <div className="md:col-span-2"><Btn variant="primary" type="submit" disabled={busy || (!pk && !sk)}>Update keys</Btn></div>
          </form>
        )}
      </Loading>
    </Card>
  )
}

export default function AdminPayments() {
  const { user, toast } = useAdmin()
  const [live, setLive] = useState(false)
  const { data, loading, error, reload } = useLoad(live ? '/api/admin/payments/live' : '/api/admin/payments', [live])
  const [filter, setFilter] = useState('all')
  const list = useMemo(() => (data || []).filter((p) => filter === 'all' || (filter === 'success' ? p.status === 'success' : p.status !== 'success')), [data, filter])
  const ok = (data || []).filter((p) => p.status === 'success')
  return (
    <>
      <PageHeader title="PAYMENTS" sub="Paystack transactions">
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter payments" className={`${inputCls} !w-40`}><option value="all">All</option><option value="success">Successful</option><option value="failed">Failed / pending</option></select>
        <Btn variant={live ? 'soft' : 'ghost'} onClick={() => setLive(!live)}>{live ? '● Live from Paystack' : 'Show live from Paystack'}</Btn>
        <Btn onClick={reload}>Refresh</Btn>
      </PageHeader>
      {user.areas.includes('keys') && <Keys />}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <Stat label="Successful payments" value={ok.length} /><Stat label="Total received" value={naira(ok.reduce((a, p) => a + p.amount, 0))} /><Stat label="Failed / pending" value={(data || []).length - ok.length} tone="warn" />
      </div>
      <Loading loading={loading} error={error}>
        {list.length === 0 ? <Empty>No payments to show yet.</Empty> : (
          <Card className="!p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead className="text-muted text-xs text-left"><tr className="border-b border-border"><th className="p-3">Reference</th><th>Order</th><th>Customer</th><th>Channel</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead>
              <tbody>{list.map((p) => (
                <tr key={p.reference} className="border-t border-border">
                  <td className="p-3 font-mono-price text-xs text-muted">{p.reference}</td><td className="font-mono-price text-cyan">{p.orderId ? `#${p.orderId}` : '—'}</td>
                  <td className="text-ink">{p.customer || p.email}</td><td className="text-muted">{p.channel || '—'}</td>
                  <td className="font-mono-price text-ink">{naira(p.amount)}</td><td className="text-muted">{p.at ? new Date(p.at).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                  <td><Badge tone={tone(p.status)}>{p.status}</Badge>{p.gateway && p.status !== 'success' && <div className="text-[11px] text-muted mt-1">{p.gateway}</div>}</td>
                </tr>))}</tbody>
            </table>
          </Card>
        )}
      </Loading>
    </>
  )
}
