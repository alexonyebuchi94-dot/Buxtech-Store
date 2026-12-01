import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { naira } from '../../lib/config.js'
import { downloadInvoice, printInvoice, stageLabel } from '../../lib/orders.js'
import { api } from '../../admin/api.js'
import { Badge, Btn, Card, Empty, Field, Loading, Modal, PageHeader, inputCls, useLoad, useToast } from '../../admin/ui.jsx'

export const STATUSES = [
  ['pending', 'Pending'], ['confirmed', 'Confirmed'], ['processing', 'Processing'], ['shipped', 'Shipped'],
  ['out-for-delivery', 'Out for Delivery'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled'], ['returned', 'Returned'],
]
export const statusTone = (s) => ({ delivered: 'green', cancelled: 'red', returned: 'red', failed: 'red', shipped: 'violet', 'out-for-delivery': 'violet', confirmed: 'cyan', processing: 'cyan', paid: 'cyan', 'pay-on-delivery': 'amber' }[s] || 'amber')
const normStatus = (s) => (s === 'pay-on-delivery' ? 'pending' : s === 'paid' ? 'processing' : s === 'failed' ? 'pending' : s)

function OrderModal({ order, onClose, onChange }) {
  const toast = useToast()
  const [status, setStatus] = useState(normStatus(order.status))
  const [tracking, setTracking] = useState(order.trackingNumber || '')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [refundAmt, setRefundAmt] = useState(order.total)

  async function run(fn, ok) {
    setBusy(true)
    try { const o = await fn(); onChange(o); toast(ok) } catch (e) { toast(e.message, 'err') }
    setBusy(false)
  }
  const rr = order.returnRequest
  const c = order.customer || {}
  return (
    <Modal title={`Order #${order.id}`} onClose={onClose} wide>
      <div className="grid md:grid-cols-2 gap-6 text-sm">
        <div className="space-y-4">
          <div><div className="text-xs text-muted mb-1">Customer</div><div className="text-ink">{c.name}</div><div className="text-muted">{c.phone} · {c.email}</div></div>
          <div><div className="text-xs text-muted mb-1">{order.shippingMethod === 'pickup' ? 'Store pickup' : 'Delivery address'}</div>{order.shippingMethod === 'pickup' ? <div className="text-ink">Customer will collect in store</div> : <><div className="text-ink">{c.address}, {c.city}</div><div className="text-muted">{c.state}</div></>}</div>
          <div>
            <div className="text-xs text-muted mb-1">Items bought</div>
            <ul className="space-y-1">{(order.items || []).map((i, k) => <li key={k} className="flex justify-between gap-3"><span className="text-ink">{i.name} × {i.qty}</span><span className="font-mono-price text-muted">{naira(i.price * i.qty)}</span></li>)}</ul>
          </div>
          <div className="border-t border-border pt-3 space-y-1 text-muted">
            <div className="flex justify-between"><span>Subtotal</span><span>{naira(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="flex justify-between"><span>Discount {order.promoCode && `(${order.promoCode})`}</span><span>−{naira(order.discount)}</span></div>}
            {order.vat > 0 && <div className="flex justify-between"><span>VAT</span><span>{naira(order.vat)}</span></div>}
            <div className="flex justify-between"><span>Delivery</span><span>{naira(order.deliveryFee)}</span></div>
            <div className="flex justify-between text-ink font-medium text-base pt-1"><span>Total</span><span className="font-mono-price text-cyan">{naira(order.total)}</span></div>
            <div className="text-xs pt-1">Payment: {order.paymentMethod === 'paystack' ? `Paystack${order.paymentChannel ? ` (${order.paymentChannel})` : ''}` : 'Pay on delivery'}{order.shippingPayment === 'on-delivery' && order.shippingDue ? ` · ${naira(order.shippingDue)} delivery fee to collect on delivery` : ''}</div>
          </div>
        </div>

        <div className="space-y-4">
          <Field label="Order status">
            <div className="flex gap-2"><select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>{STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              <Btn variant="primary" disabled={busy || status === normStatus(order.status)} onClick={() => run(() => api(`/api/orders/${order.id}/status`, { method: 'PUT', body: { status } }), 'Status updated')}>Update</Btn></div>
          </Field>
          <Field label="Tracking number">
            <div className="flex gap-2"><input className={inputCls} value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="e.g. GIG-123456789" />
              <Btn disabled={busy || tracking === (order.trackingNumber || '')} onClick={() => run(() => api(`/api/orders/${order.id}/tracking`, { method: 'PUT', body: { trackingNumber: tracking } }), 'Tracking saved')}>Save</Btn></div>
          </Field>
          <div className="flex gap-2 flex-wrap">
            <Btn variant="soft" onClick={() => printInvoice(order)}>Print invoice</Btn>
            <Btn onClick={() => downloadInvoice(order)}>Download invoice</Btn>
          </div>

          {rr && (
            <Card className="!p-4 border-amber-400/40 space-y-3">
              <div className="flex items-center justify-between"><span className="text-amber-400 font-medium">Return request</span><Badge tone={rr.status === 'rejected' ? 'red' : rr.status === 'requested' ? 'amber' : 'green'}>{rr.status}</Badge></div>
              <p className="text-ink">“{rr.reason}”</p>
              <input className={inputCls} placeholder="Note to customer (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="flex gap-2 flex-wrap">
                {rr.status === 'requested' && <><Btn variant="soft" disabled={busy} onClick={() => run(() => api(`/api/admin/orders/${order.id}/return`, { method: 'POST', body: { action: 'approve', note } }), 'Return approved')}>Approve</Btn><Btn variant="danger" disabled={busy} onClick={() => run(() => api(`/api/admin/orders/${order.id}/return`, { method: 'POST', body: { action: 'reject', note } }), 'Return rejected')}>Reject</Btn></>}
                {rr.status === 'approved' && <Btn variant="soft" disabled={busy} onClick={() => run(() => api(`/api/admin/orders/${order.id}/return`, { method: 'POST', body: { action: 'received', note } }), 'Marked returned — stock restored')}>Item received back</Btn>}
              </div>
            </Card>
          )}
          {(order.paid || ['paid', 'delivered', 'returned', 'cancelled'].includes(order.status) || rr) && !order.refund && order.paymentMethod === 'paystack' && (
            <Card className="!p-4 space-y-2">
              <div className="text-ink font-medium">Refund</div>
              <div className="flex gap-2"><input type="number" className={inputCls} value={refundAmt} onChange={(e) => setRefundAmt(e.target.value)} />
                <Btn variant="danger" disabled={busy} onClick={() => confirm(`Refund ${naira(refundAmt)} through Paystack?`) && run(() => api(`/api/admin/orders/${order.id}/refund`, { method: 'POST', body: { amount: Number(refundAmt), viaPaystack: true } }), 'Refund sent via Paystack')}>Refund via Paystack</Btn></div>
              <button className="text-xs text-muted hover:text-cyan" onClick={() => run(() => api(`/api/admin/orders/${order.id}/refund`, { method: 'POST', body: { amount: Number(refundAmt) } }), 'Marked as refunded')}>I already refunded manually — mark as refunded</button>
            </Card>
          )}
          {order.refund && <p className="text-green-400 text-sm">Refunded {naira(order.refund.amount)} ({order.refund.via})</p>}

          <div><div className="text-xs text-muted mb-1">History</div>
            <ul className="space-y-1.5 max-h-40 overflow-y-auto">{[...(order.history || [])].reverse().map((h, i) => <li key={i} className="text-xs text-muted"><span className="text-ink">{h.note}</span> · {new Date(h.at).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</li>)}</ul></div>
        </div>
      </div>
    </Modal>
  )
}

export default function AdminOrders() {
  const { data, setData, loading, error } = useLoad('/api/orders/admin/all')
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState(params.get('filter') || 'all')
  const [openId, setOpenId] = useState(params.get('open'))

  const orders = data || []
  const list = useMemo(() => orders.filter((o) => {
    if (filter === 'returns' ? !o.returnRequest : filter !== 'all' && normStatus(o.status) !== filter) return false
    const s = q.toLowerCase()
    return !s || [o.id, o.customer?.name, o.customer?.phone, o.customer?.email, o.customer?.city, o.customer?.state].some((v) => String(v || '').toLowerCase().includes(s))
  }), [orders, q, filter])
  const open = orders.find((o) => o.id === openId)
  useEffect(() => { if (open && !open.seen) api(`/api/orders/${open.id}/seen`, { method: 'PUT', body: { seen: true } }).then((o) => setData((d) => d.map((x) => (x.id === o.id ? o : x)))).catch(() => {}) }, [openId]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <PageHeader title="ORDERS" sub={`${orders.length} total`}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, order ID…" aria-label="Search orders" className={`${inputCls} !w-64`} />
        <select value={filter} onChange={(e) => { setFilter(e.target.value); setParams({}) }} aria-label="Filter by status" className={`${inputCls} !w-44`}>
          <option value="all">All statuses</option>{STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}<option value="returns">Return requests</option>
        </select>
      </PageHeader>
      <Loading loading={loading} error={error}>
        {list.length === 0 ? <Empty>No orders match.</Empty> : (
          <Card className="!p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[860px]">
              <thead className="text-muted text-xs text-left"><tr className="border-b border-border"><th className="p-3">Order</th><th>Customer</th><th>Phone</th><th>Location</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>{list.map((o) => (
                <tr key={o.id} onClick={() => setOpenId(o.id)} className="border-t border-border hover:bg-base cursor-pointer">
                  <td className="p-3"><span className="font-mono-price text-cyan">#{o.id}</span>{!o.seen && <span className="ml-2 text-[10px] bg-cyan text-base rounded px-1.5 py-0.5 font-bold">NEW</span>}<div className="text-xs text-muted">{new Date(o.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}</div></td>
                  <td className="text-ink">{o.customer?.name}</td>
                  <td className="text-muted">{o.customer?.phone}</td>
                  <td className="text-muted">{o.shippingMethod === 'pickup' ? 'Store pickup' : `${o.customer?.city}, ${o.customer?.state}`}</td>
                  <td className="text-muted max-w-[220px] truncate">{(o.items || []).map((i) => `${i.name} ×${i.qty}`).join(', ')}</td>
                  <td className="font-mono-price text-ink">{naira(o.total)}</td>
                  <td><Badge tone={statusTone(o.status)}>{stageLabel(o)}</Badge>{o.returnRequest?.status === 'requested' && <Badge tone="amber">return</Badge>}</td>
                </tr>))}</tbody>
            </table>
          </Card>
        )}
      </Loading>
      {open && <OrderModal key={open.id + (open.history?.length || 0)} order={open} onClose={() => setOpenId(null)} onChange={(o) => setData((d) => d.map((x) => (x.id === o.id ? o : x)))} />}
    </>
  )
}
