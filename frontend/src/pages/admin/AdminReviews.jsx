import { useMemo, useState } from 'react'
import { api } from '../../admin/api.js'
import StarRating from '../../components/StarRating.jsx'
import { Badge, Btn, Card, Empty, Loading, PageHeader, inputCls, useAdmin, useLoad } from '../../admin/ui.jsx'

export default function AdminReviews() {
  const { toast } = useAdmin()
  const { data, setData, loading, error } = useLoad('/api/admin/reviews')
  const settings = useLoad('/api/admin/settings')
  const [filter, setFilter] = useState('pending')
  const [reply, setReply] = useState({})
  const list = useMemo(() => (data || []).filter((r) => filter === 'all' || r.status === filter), [data, filter])
  const pending = (data || []).filter((r) => r.status === 'pending').length

  async function update(r, body, msg) {
    try { const u = await api(`/api/admin/reviews/${r.id}`, { method: 'PUT', body }); setData((d) => d.map((x) => (x.id === r.id ? { ...x, ...u } : x))); toast(msg) } catch (e) { toast(e.message, 'err') }
  }
  async function remove(r) {
    if (!confirm('Delete this review permanently?')) return
    try { await api(`/api/admin/reviews/${r.id}`, { method: 'DELETE' }); setData((d) => d.filter((x) => x.id !== r.id)); toast('Review deleted') } catch (e) { toast(e.message, 'err') }
  }
  async function auto(v) { try { await api('/api/admin/settings/reviews', { method: 'PUT', body: { autoApprove: v } }); settings.reload(); toast(v ? 'New reviews will be published automatically' : 'New reviews now wait for your approval') } catch (e) { toast(e.message, 'err') } }

  return (
    <>
      <PageHeader title="REVIEWS" sub={`${pending} waiting for approval`}>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter reviews" className={`${inputCls} !w-44`}><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="all">All</option></select>
      </PageHeader>
      {settings.data && <label className="flex items-center gap-2 text-sm text-muted mb-5 cursor-pointer"><input type="checkbox" className="accent-cyan" checked={settings.data.reviews.autoApprove} onChange={(e) => auto(e.target.checked)} /> Publish new reviews automatically (skip approval)</label>}
      <Loading loading={loading} error={error}>
        {list.length === 0 ? <Empty>No {filter === 'all' ? '' : filter} reviews.</Empty> : (
          <div className="space-y-4">{list.map((r) => (
            <Card key={r.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><div className="text-ink font-medium">{r.name} <span className="text-muted font-normal text-xs">· {new Date(r.createdAt).toLocaleDateString('en-NG')}</span></div><div className="text-xs text-cyan">{r.productName}</div></div>
                <div className="flex items-center gap-3"><StarRating value={r.rating} size={14} /><Badge tone={r.status === 'approved' ? 'green' : r.status === 'rejected' ? 'red' : 'amber'}>{r.status}</Badge></div>
              </div>
              {r.comment && <p className="text-muted text-sm mt-3">{r.comment}</p>}
              {r.reply && <p className="text-sm mt-3 pl-3 border-l-2 border-cyan text-ink"><span className="text-cyan text-xs font-mono-price block">YOUR REPLY</span>{r.reply}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {r.status !== 'approved' && <Btn variant="soft" onClick={() => update(r, { status: 'approved' }, 'Review approved')}>Approve</Btn>}
                {r.status !== 'rejected' && <Btn onClick={() => update(r, { status: 'rejected' }, 'Review rejected')}>Reject</Btn>}
                <Btn variant="danger" onClick={() => remove(r)}>Delete</Btn>
              </div>
              <div className="mt-3 flex gap-2"><input className={inputCls} placeholder={r.reply ? 'Edit your reply…' : 'Write a public reply…'} value={reply[r.id] ?? ''} onChange={(e) => setReply({ ...reply, [r.id]: e.target.value })} /><Btn disabled={!(reply[r.id] || '').trim()} onClick={() => update(r, { reply: reply[r.id] }, 'Reply posted').then(() => setReply((s) => ({ ...s, [r.id]: '' })))}>{r.reply ? 'Update' : 'Reply'}</Btn></div>
            </Card>))}</div>
        )}
      </Loading>
    </>
  )
}
