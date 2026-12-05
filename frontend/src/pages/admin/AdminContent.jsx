import { useEffect, useState } from 'react'
import { api } from '../../admin/api.js'
import { Btn, Card, Field, Loading, MediaUploader, PageHeader, inputCls, useAdmin, useLoad } from '../../admin/ui.jsx'

export default function AdminContent() {
  const { toast } = useAdmin()
  const { data, loading, error, reload } = useLoad('/api/admin/settings')
  const [c, setC] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (data) {
      const content = JSON.parse(JSON.stringify(data.content))
      setC({
        ...content,
        heroHeadline: content.heroHeadline || 'Technology that\nmoves you\nforward.',
        heroDescription: content.heroDescription || 'Discover laptops, desktops, smart gadgets and gaming gear selected for the way you work, create and play.',
        words: (content.rotatingWords || []).join('\n'),
      })
    }
  }, [data])
  const set = (k, v) => setC((x) => ({ ...x, [k]: v }))
  const setSlide = (i, patch) => set('slides', c.slides.map((s, k) => (k === i ? { ...s, ...patch } : s)))

  async function save() {
    setBusy(true)
    try {
      const { words, ...rest } = c
      const rotatingWords = words.split('\n').map((w) => w.trim()).filter(Boolean)
      if (!rotatingWords.length) throw new Error('Add at least one rotating word')
      await api('/api/admin/settings/content', { method: 'PUT', body: { ...rest, rotatingWords } })
      toast('Website content saved — live on the store')
      reload()
    } catch (e) { toast(e.message, 'err') }
    setBusy(false)
  }
  const area = (k, rows = 4) => <textarea rows={rows} className={inputCls} value={c[k] || ''} onChange={(e) => set(k, e.target.value)} />

  return (
    <>
      <PageHeader title="Website content" sub="Edit what visitors see — no code needed"><Btn variant="primary" onClick={save} disabled={busy || !c}>{busy ? 'Saving…' : 'Save all changes'}</Btn></PageHeader>
      <Loading loading={loading || !c} error={error}>
        {c && (
          <div className="space-y-6">
            <Card className="space-y-4">
              <h2 className="font-display text-lg text-ink">Landing page hero</h2>
              <Field label="Main headline" hint="Line breaks are preserved on the landing page.">{area('heroHeadline', 3)}</Field>
              <Field label="Supporting description">{area('heroDescription', 3)}</Field>
              <Field label="Rotating hero words" hint="One per line — shown in random order">{area('words', 8)}</Field>
            </Card>

            <Card className="space-y-4">
              <div className="flex items-center justify-between"><h2 className="font-display text-lg text-ink">Home slider · videos & flyers</h2><Btn onClick={() => set('slides', [...c.slides, { type: 'video', title: 'New slide', sub: '', src: '', to: '/shop' }])}>+ Add slide</Btn></div>
              <p className="text-xs text-muted">Upload an MP4 for video slides or an image for flyers. Slides without media show a placeholder card.</p>
              <div className="grid lg:grid-cols-2 gap-4">
                {c.slides.map((s, i) => (
                  <div key={i} className="border border-border rounded-lg p-4 space-y-3 bg-base">
                    <div className="flex items-center justify-between"><span className="text-xs text-muted font-mono-price">SLIDE {i + 1}</span>
                      <div className="flex gap-1"><Btn disabled={i === 0} onClick={() => set('slides', c.slides.map((x, k) => (k === i - 1 ? c.slides[i] : k === i ? c.slides[i - 1] : x)))}>↑</Btn><Btn disabled={i === c.slides.length - 1} onClick={() => set('slides', c.slides.map((x, k) => (k === i + 1 ? c.slides[i] : k === i ? c.slides[i + 1] : x)))}>↓</Btn><Btn variant="danger" onClick={() => set('slides', c.slides.filter((_, k) => k !== i))}>Remove</Btn></div></div>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Type"><select className={inputCls} value={s.type} onChange={(e) => setSlide(i, { type: e.target.value })}><option value="video">Video</option><option value="flyer">Flyer (image)</option></select></Field>
                      <Field label="Links to"><input className={inputCls} value={s.to} onChange={(e) => setSlide(i, { to: e.target.value })} /></Field>
                      <Field label="Title"><input className={inputCls} value={s.title} onChange={(e) => setSlide(i, { title: e.target.value })} /></Field>
                      <Field label="Small caption"><input className={inputCls} value={s.sub} onChange={(e) => setSlide(i, { sub: e.target.value })} /></Field>
                    </div>
                    <MediaUploader kind={s.type === 'video' ? 'video' : 'image'} label={s.type === 'video' ? 'Video file (MP4)' : 'Flyer image'} value={s.src} onChange={(v) => setSlide(i, { src: v })} />
                  </div>
                ))}
              </div>
            </Card>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="space-y-4">
                <h2 className="font-display text-lg text-ink">Landing page & banner</h2>
                <Field label="Banner text (top of every page)"><input className={inputCls} value={c.banner} onChange={(e) => set('banner', e.target.value)} /></Field>
              </Card>
              <Card className="space-y-4">
                <h2 className="font-display text-lg text-ink">Footer</h2>
                <Field label="Footer text">{area('footer', 4)}</Field>
                <p className="text-xs text-muted">Social links and contact details live under Settings.</p>
              </Card>
              <Card className="space-y-4 lg:col-span-2">
                <h2 className="font-display text-lg text-ink">About us page</h2>
                <Field label="About Us text" hint="Separate paragraphs with a blank line. Leave empty to keep the original text.">{area('about', 9)}</Field>
              </Card>
              <Card className="space-y-4 lg:col-span-2">
                <h2 className="font-display text-lg text-ink">Customer service page</h2>
                <Field label="Intro text"><textarea rows={3} className={inputCls} value={c.customerService.intro} onChange={(e) => set('customerService', { ...c.customerService, intro: e.target.value })} /></Field>
                <Field label="Support hours (optional)" hint="e.g. Mon–Sat, 9am – 6pm"><input className={inputCls} value={c.customerService.hours} onChange={(e) => set('customerService', { ...c.customerService, hours: e.target.value })} /></Field>
                <p className="text-xs text-muted">Phone, WhatsApp and email shown on this page come from Settings → Store details.</p>
              </Card>
            </div>
          </div>
        )}
      </Loading>
    </>
  )
}
