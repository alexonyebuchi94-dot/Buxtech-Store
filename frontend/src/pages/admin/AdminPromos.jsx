import { useState } from 'react'
import { naira } from '../../lib/config.js'
import { api } from '../../admin/api.js'
import { Badge, Btn, Card, Empty, Field, Loading, Modal, PageHeader, Toggle, inputCls, useAdmin, useLoad } from '../../admin/ui.jsx'

const blank = { code: '', type: 'percent', value: '', minOrder: '', expiresAt: '', usageLimit: '', active: true }
const describe = (p) => (p.type === 'percent' ? `${p.value}% off` : p.type === 'fixed' ? `${naira(p.value)} off` : 'Free delivery')
const expired = (p) => p.expiresAt && new Date(p.expiresAt) < new Date()

export default function AdminPromos() {
  const { toast } = useAdmin()
  const { data, setData, loading, error, reload } = useLoad('/api/admin/promos')
  const [edit, setEdit] = useState(null)
  const [f, setF] = useState(blank)
  const open = (p) => { setEdit(p ? p.code : 'new'); setF(p ? { ...blank, ...p, expiresAt: p.expiresAt ? p.expiresAt.slice(0, 10) : '' } : blank) }
  async function save(e) {
    e.preventDefault()
    try {
      if (edit === 'new') await api('/api/admin/promos', { method: 'POST', body: f })
      else await api(`/api/admin/promos/${edit}`, { method: 'PUT', body: f })
      toast('Promo code saved'); setEdit(null); reload()
    } catch (x) { toast(x.message, 'err') }
  }
  async function toggle(p) { try { const u = await api(`/api/admin/promos/${p.code}`, { method: 'PUT', body: { active: !p.active } }); setData((d) => d.map((x) => (x.code === p.code ? u : x))) } catch (e) { toast(e.message, 'err') } }
  async function remove(p) { if (!confirm(`Delete code ${p.code}?`)) return; try { await api(`/api/admin/promos/${p.code}`, { method: 'DELETE' }); setData((d) => d.filter((x) => x.code !== p.code)); toast('Deleted') } catch (e) { toast(e.message, 'err') } }

  return (
    <>
      <PageHeader title="PROMO CODES" sub="Discounts customers can apply in their cart"><Btn variant="primary" onClick={() => open(null)}>+ Create code</Btn></PageHeader>
      <Loading loading={loading} error={error}>
        {data?.length === 0 ? <Empty>No promo codes yet. Create one to start offering discounts.</Empty> : (
          <Card className="!p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead className="text-muted text-xs text-left"><tr className="border-b border-border"><th className="p-3">Code</th><th>Discount</th><th>Min. order</th><th>Expires</th><th>Used</th><th>Status</th><th /></tr></thead>
              <tbody>{(data || []).map((p) => (
                <tr key={p.code} className="border-t border-border">
                  <td className="p-3 font-mono-price text-cyan">{p.code}</td><td className="text-ink">{describe(p)}</td>
                  <td className="text-muted">{p.minOrder ? naira(p.minOrder) : '—'}</td>
                  <td className={expired(p) ? 'text-red-400' : 'text-muted'}>{p.expiresAt ? new Date(p.expiresAt).toLocaleDateString('en-NG') : 'Never'}</td>
                  <td className="text-ink">{p.usageCount || 0}{p.usageLimit ? ` / ${p.usageLimit}` : ''}</td>
                  <td>{expired(p) ? <Badge tone="red">Expired</Badge> : <button onClick={() => toggle(p)} aria-label="Toggle active"><Badge tone={p.active ? 'green' : 'muted'}>{p.active ? 'Active' : 'Off'}</Badge></button>}</td>
                  <td className="text-right pr-3 whitespace-nowrap"><Btn onClick={() => open(p)}>Edit</Btn> <Btn variant="danger" onClick={() => remove(p)}>Delete</Btn></td>
                </tr>))}</tbody>
            </table>
          </Card>
        )}
      </Loading>
      {edit && (
        <Modal title={edit === 'new' ? 'Create promo code' : `Edit ${edit}`} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="space-y-4">
            <Field label="Code *"><input required disabled={edit !== 'new'} className={`${inputCls} uppercase`} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} placeholder="e.g. BLACKFRIDAY" /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Discount type"><select className={inputCls} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}><option value="percent">Percentage (%)</option><option value="fixed">Fixed amount (₦)</option><option value="freeship">Free delivery</option></select></Field>
              {f.type !== 'freeship' && <Field label={f.type === 'percent' ? 'Percentage *' : 'Amount (₦) *'}><input required type="number" min="1" max={f.type === 'percent' ? 100 : undefined} className={inputCls} value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></Field>}
              <Field label="Minimum order (₦)"><input type="number" min="0" className={inputCls} value={f.minOrder} onChange={(e) => setF({ ...f, minOrder: e.target.value })} /></Field>
              <Field label="Expiry date"><input type="date" className={inputCls} value={f.expiresAt} onChange={(e) => setF({ ...f, expiresAt: e.target.value })} /></Field>
              <Field label="Usage limit" hint="0 = unlimited"><input type="number" min="0" className={inputCls} value={f.usageLimit} onChange={(e) => setF({ ...f, usageLimit: e.target.value })} /></Field>
            </div>
            <Toggle label="Active" checked={f.active} onChange={(v) => setF({ ...f, active: v })} />
            <div className="flex justify-end gap-2"><Btn onClick={() => setEdit(null)}>Cancel</Btn><Btn variant="primary" type="submit">Save</Btn></div>
          </form>
        </Modal>
      )}
    </>
  )
}
