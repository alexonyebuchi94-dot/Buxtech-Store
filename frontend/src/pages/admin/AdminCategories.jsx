import { useState } from 'react'
import { api } from '../../admin/api.js'
import { Badge, Btn, Card, Empty, Field, Loading, MediaUploader, Modal, PageHeader, inputCls, useAdmin, useLoad } from '../../admin/ui.jsx'

function CatForm({ cat, onClose, onSaved }) {
  const { toast } = useAdmin()
  const [f, setF] = useState(cat ? { ...cat, subs: [...(cat.subs || [])] } : { name: '', image: '', order: 0, subs: [] })
  const [newSub, setNewSub] = useState('')
  const [busy, setBusy] = useState(false)
  const addSub = () => { const n = newSub.trim(); if (!n) return; setF({ ...f, subs: [...f.subs, { name: n, slug: '' }] }); setNewSub('') }
  async function save(e) {
    e.preventDefault(); setBusy(true)
    try { onSaved(cat ? await api(`/api/admin/categories/${cat.id}`, { method: 'PUT', body: f }) : await api('/api/admin/categories', { method: 'POST', body: f })); toast('Category saved') } catch (x) { toast(x.message, 'err') }
    setBusy(false)
  }
  return (
    <Modal title={cat ? 'Edit category' : 'Add category'} onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Category name *"><input required className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Display order" hint="Lower numbers show first"><input type="number" className={inputCls} value={f.order} onChange={(e) => setF({ ...f, order: e.target.value })} /></Field>
        <MediaUploader kind="image" label="Category image" value={f.image} onChange={(v) => setF({ ...f, image: v })} />
        <div>
          <div className="text-xs text-muted mb-2">Sub-categories</div>
          <div className="space-y-2 mb-2">{f.subs.map((s, i) => (
            <div key={i} className="flex gap-2"><input className={inputCls} value={s.name} onChange={(e) => setF({ ...f, subs: f.subs.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })} /><Btn variant="danger" onClick={() => setF({ ...f, subs: f.subs.filter((_, k) => k !== i) })}>✕</Btn></div>
          ))}</div>
          <div className="flex gap-2"><input className={inputCls} placeholder="New sub-category name" value={newSub} onChange={(e) => setNewSub(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSub())} /><Btn onClick={addSub}>Add</Btn></div>
        </div>
        <div className="flex justify-end gap-2"><Btn onClick={onClose}>Cancel</Btn><Btn variant="primary" type="submit" disabled={busy}>Save</Btn></div>
      </form>
    </Modal>
  )
}

export default function AdminCategories() {
  const { toast } = useAdmin()
  const { data, setData, loading, error, reload } = useLoad('/api/admin/categories')
  const [editing, setEditing] = useState(null)
  async function remove(c) {
    if (!confirm(`Delete the “${c.name}” category?`)) return
    try { await api(`/api/admin/categories/${c.id}`, { method: 'DELETE' }); setData((d) => d.filter((x) => x.id !== c.id)); toast('Category deleted') } catch (e) { toast(e.message, 'err') }
  }
  return (
    <>
      <PageHeader title="CATEGORIES" sub="Categories and sub-categories shown in the store menu and shop filters"><Btn variant="primary" onClick={() => setEditing('new')}>+ Add category</Btn></PageHeader>
      <Loading loading={loading} error={error}>
        {data?.length === 0 ? <Empty>No categories yet.</Empty> : (
          <div className="grid md:grid-cols-2 gap-4">
            {(data || []).map((c) => (
              <Card key={c.id} className="flex gap-4">
                {c.image ? <img src={c.image} alt="" className="w-20 h-20 rounded object-cover border border-border" /> : <div className="w-20 h-20 rounded bg-base border border-border flex items-center justify-center text-muted text-xs">No image</div>}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2"><h3 className="text-ink font-medium">{c.name}</h3><Badge>order {c.order || 0}</Badge></div>
                  <div className="flex gap-1 flex-wrap mt-2">{(c.subs || []).map((s) => <Badge key={s.slug} tone="cyan">{s.name}</Badge>)}{!c.subs?.length && <span className="text-xs text-muted">No sub-categories</span>}</div>
                  <div className="flex gap-2 mt-3"><Btn onClick={() => setEditing(c)}>Edit</Btn><Btn variant="danger" onClick={() => remove(c)}>Delete</Btn></div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Loading>
      {editing && <CatForm cat={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload() }} />}
    </>
  )
}
