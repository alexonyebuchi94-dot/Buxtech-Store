import { useEffect, useState } from 'react'
import { api } from '../../admin/api.js'
import { Badge, Btn, Card, Field, Loading, MediaUploader, Modal, PageHeader, Toggle, inputCls, useAdmin, useLoad } from '../../admin/ui.jsx'

const ROLES = ['Super Admin', 'Manager', 'Staff']
const ROLE_HELP = { 'Super Admin': 'Everything, including staff, settings and Paystack keys', Manager: 'Products, orders, customers, promos, content, analytics — not staff or keys', Staff: 'Orders, inventory (restock) and customer service only' }

function StoreForm() {
  const { toast } = useAdmin()
  const { data, loading, error, reload } = useLoad('/api/admin/settings')
  const [s, setS] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (data) setS({ ...data.store }) }, [data])
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }))
  async function save() { setBusy(true); try { await api('/api/admin/settings/store', { method: 'PUT', body: s }); toast('Store details saved'); reload() } catch (e) { toast(e.message, 'err') } setBusy(false) }
  return (
    <Loading loading={loading || !s} error={error}>
      {s && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between"><h2 className="font-display text-lg text-ink">STORE DETAILS</h2><Btn variant="primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</Btn></div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Store name"><input className={inputCls} value={s.name} onChange={(e) => set('name', e.target.value)} /></Field>
            <Field label="Contact email"><input type="email" className={inputCls} value={s.email} onChange={(e) => set('email', e.target.value)} /></Field>
            <Field label="Phone number"><input className={inputCls} value={s.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
            <Field label="WhatsApp number" hint="International format, digits only — e.g. 2348123590484"><input className={inputCls} value={s.whatsapp} onChange={(e) => set('whatsapp', e.target.value.replace(/\D/g, ''))} /></Field>
            <Field label="Store address" className="md:col-span-2"><input className={inputCls} value={s.address} onChange={(e) => set('address', e.target.value)} /></Field>
            <div className="md:col-span-2"><MediaUploader kind="image" label="Logo (replaces the default mark in the header and footer)" value={s.logo} onChange={(v) => set('logo', v)} /></div>
            {['instagram', 'facebook', 'x', 'tiktok'].map((k) => <Field key={k} label={`${k === 'x' ? 'X / Twitter' : k[0].toUpperCase() + k.slice(1)} link`}><input className={inputCls} value={s[k] || ''} onChange={(e) => set(k, e.target.value)} placeholder="https://…" /></Field>)}
          </div>
        </Card>
      )}
    </Loading>
  )
}

function Staff() {
  const { toast, user } = useAdmin()
  const { data, setData, loading, error, reload } = useLoad('/api/admin/staff')
  const [edit, setEdit] = useState(null)
  const [f, setF] = useState({})
  const open = (s) => { setEdit(s ? s.id : 'new'); setF(s ? { name: s.name, role: s.role, active: s.active !== false, password: '' } : { username: '', name: '', role: 'Staff', password: '' }) }
  async function save(e) {
    e.preventDefault()
    try {
      if (edit === 'new') await api('/api/admin/staff', { method: 'POST', body: f })
      else await api(`/api/admin/staff/${edit}`, { method: 'PUT', body: { ...f, password: f.password || undefined } })
      toast('Staff account saved'); setEdit(null); reload()
    } catch (x) { toast(x.message, 'err') }
  }
  async function remove(s) { if (!confirm(`Delete ${s.name}?`)) return; try { await api(`/api/admin/staff/${s.id}`, { method: 'DELETE' }); setData((d) => d.filter((x) => x.id !== s.id)); toast('Deleted') } catch (e) { toast(e.message, 'err') } }
  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between"><h2 className="font-display text-lg text-ink">STAFF ACCOUNTS</h2><Btn variant="primary" onClick={() => open(null)}>+ Add staff</Btn></div>
      <div className="grid sm:grid-cols-3 gap-2 text-xs text-muted">{ROLES.map((r) => <div key={r} className="border border-border rounded-lg p-3"><div className="text-ink text-sm mb-1">{r}</div>{ROLE_HELP[r]}</div>)}</div>
      <Loading loading={loading} error={error}>
        <div className="overflow-x-auto"><table className="w-full text-sm min-w-[560px]">
          <thead className="text-muted text-xs text-left"><tr className="border-b border-border"><th className="py-2">Name</th><th>Username</th><th>Role</th><th>Status</th><th>Last login</th><th /></tr></thead>
          <tbody>{(data || []).map((s) => (
            <tr key={s.id} className="border-t border-border">
              <td className="py-2.5 text-ink">{s.name}{s.id === user.id && <span className="text-xs text-muted"> (you)</span>}</td><td className="text-muted">{s.username}</td>
              <td><Badge tone={s.role === 'Super Admin' ? 'cyan' : s.role === 'Manager' ? 'violet' : 'muted'}>{s.role}</Badge></td><td>{s.active === false ? <Badge tone="red">Disabled</Badge> : <Badge tone="green">Active</Badge>}</td>
              <td className="text-muted">{s.lastLogin ? new Date(s.lastLogin).toLocaleDateString('en-NG') : '—'}</td>
              <td className="text-right whitespace-nowrap"><Btn onClick={() => open(s)}>Edit</Btn> <Btn variant="danger" onClick={() => remove(s)}>Delete</Btn></td>
            </tr>))}</tbody>
        </table></div>
      </Loading>
      {edit && (
        <Modal title={edit === 'new' ? 'Add staff member' : 'Edit staff member'} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="space-y-4">
            {edit === 'new' && <Field label="Username *"><input required className={inputCls} value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} autoComplete="off" /></Field>}
            <Field label="Full name *"><input required className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
            <Field label="Role" hint={ROLE_HELP[f.role]}><select className={inputCls} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></Field>
            <Field label={edit === 'new' ? 'Password * (6+ characters)' : 'New password (leave blank to keep)'}><input type="password" required={edit === 'new'} minLength={f.password ? 6 : undefined} className={inputCls} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="new-password" /></Field>
            {edit !== 'new' && <Toggle label="Account active" checked={f.active} onChange={(v) => setF({ ...f, active: v })} />}
            <div className="flex justify-end gap-2"><Btn onClick={() => setEdit(null)}>Cancel</Btn><Btn variant="primary" type="submit">Save</Btn></div>
          </form>
        </Modal>
      )}
    </Card>
  )
}

export default function AdminSettings() {
  const { user, toast } = useAdmin()
  const [busy, setBusy] = useState(false)
  async function reset() {
    if (!confirm('Replace ALL products with the starter placeholder catalog? Your current products will be deleted.')) return
    setBusy(true); try { await api('/api/admin/products-reset-starter', { method: 'POST' }); toast('Starter catalog restored') } catch (e) { toast(e.message, 'err') } setBusy(false)
  }
  const isSuper = user.role === 'Super Admin'
  return (
    <>
      <PageHeader title="SETTINGS" sub="Store details and staff" />
      <div className="space-y-6">
        {isSuper ? <StoreForm /> : <Card className="text-sm text-muted">Only a Super Admin can change store settings and staff accounts.</Card>}
        {isSuper && <Staff />}
        {isSuper && <Card className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-lg text-ink">STARTER CATALOG</h2><p className="text-xs text-muted">Replace every product with the built-in placeholder catalog (for a fresh start).</p></div><Btn variant="danger" onClick={reset} disabled={busy}>Reset products</Btn></Card>}
        <Card className="text-sm text-muted">Logged in as <span className="text-ink">{user.name}</span> · {user.role}</Card>
      </div>
    </>
  )
}
