import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { api } from './api.js'
import { uploadMedia } from '../components/ImageUploader.jsx'

export const AdminCtx = createContext(null)
export const useAdmin = () => useContext(AdminCtx)

export const inputCls = 'w-full bg-base border border-border rounded px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:border-cyan outline-none'
export const cx = (...a) => a.filter(Boolean).join(' ')

export function Btn({ variant = 'ghost', className = '', ...p }) {
  const v = {
    primary: 'bg-cyan text-base font-semibold shadow-glow hover:shadow-glowStrong',
    ghost: 'border border-border text-ink hover:border-cyan hover:text-cyan',
    danger: 'border border-red-400/40 text-red-400 hover:bg-red-400/10',
    soft: 'border border-cyan/40 text-cyan hover:bg-cyan/10',
  }[variant]
  return <button type="button" {...p} className={cx('rounded px-4 py-2 text-sm transition-all disabled:opacity-50 whitespace-nowrap', v, className)} />
}

export const Card = ({ className = '', ...p }) => <div {...p} className={cx('bg-surface border border-border rounded-xl p-4 sm:p-5', className)} />

export function PageHeader({ title, sub, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
      <div><h1 className="font-display text-2xl sm:text-3xl text-ink tracking-wide">{title}</h1>{sub && <p className="text-muted text-sm mt-1">{sub}</p>}</div>
      <div className="flex gap-2 flex-wrap">{children}</div>
    </div>
  )
}

export function Stat({ label, value, sub, tone }) {
  return (
    <Card>
      <div className="text-muted text-xs uppercase tracking-wider">{label}</div>
      <div className={cx('font-mono-price text-2xl sm:text-3xl mt-1', tone === 'warn' ? 'text-amber-400' : 'text-cyan')}>{value}</div>
      {sub && <div className="text-muted text-xs mt-1">{sub}</div>}
    </Card>
  )
}

const TONES = { cyan: 'text-cyan border-cyan/40', green: 'text-green-400 border-green-400/40', red: 'text-red-400 border-red-400/40', amber: 'text-amber-400 border-amber-400/40', violet: 'text-violet border-violet/40', muted: 'text-muted border-border' }
export const Badge = ({ tone = 'muted', children }) => <span className={cx('inline-block text-[11px] border rounded-full px-2.5 py-0.5 uppercase tracking-wide whitespace-nowrap', TONES[tone])}>{children}</span>

export function Field({ label, hint, children, className = '' }) {
  return <label className={cx('block', className)}><span className="text-xs text-muted block mb-1">{label}</span>{children}{hint && <span className="text-[11px] text-muted block mt-1">{hint}</span>}</label>
}

export function Modal({ title, onClose, children, wide }) {
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const k = (e) => { if (e.key === 'Escape') onCloseRef.current() }
    document.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', k)
      document.body.style.overflow = previousOverflow
    }
  }, [])
  return (
    <div className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm flex items-start justify-center p-2 sm:p-4 overflow-y-auto overscroll-contain" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cx('bg-surface border border-border rounded-xl w-full h-[calc(100dvh-1rem)] sm:h-[calc(100dvh-2rem)] max-h-[calc(100vh-1rem)] max-h-[calc(100dvh-1rem)] flex flex-col', wide ? 'max-w-4xl' : 'max-w-xl')} role="dialog" aria-modal="true" aria-label={title}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0 sticky top-0 bg-surface rounded-t-xl">
          <h2 className="font-display text-xl text-ink">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-cyan text-lg">✕</button>
        </div>
        <div className="p-5 flex-1 min-h-0 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>
  )
}

// Loads data from the admin API with loading/error states
export function useLoad(path, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const reload = useCallback(async () => {
    setLoading(true); setError('')
    try { setData(await api(path)) } catch (e) { setError(e.message) }
    setLoading(false)
  }, [path]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { reload() }, [reload, ...deps]) // eslint-disable-line react-hooks/exhaustive-deps
  return { data, setData, error, loading, reload }
}

export function Loading({ error, loading, children }) {
  if (loading) return <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
  if (error) return <Card className="border-red-400/40 text-red-300 text-sm">{error}</Card>
  return children
}

export const Empty = ({ children }) => <div className="text-center text-muted text-sm py-12 border border-dashed border-border rounded-xl">{children}</div>

export function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className="flex items-start gap-3 cursor-pointer select-none">
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cx('mt-0.5 w-10 h-6 rounded-full border transition-colors shrink-0 relative', checked ? 'bg-cyan border-cyan' : 'bg-base border-border')}>
        <span className={cx('absolute top-0.5 w-4.5 h-4.5 rounded-full transition-all', checked ? 'left-[1.15rem] bg-[#0A0E14]' : 'left-0.5 bg-muted')} style={{ width: 18, height: 18 }} />
      </button>
      <span><span className="text-sm text-ink block">{label}</span>{hint && <span className="text-xs text-muted block">{hint}</span>}</span>
    </label>
  )
}

// Upload (Cloudinary) or paste a URL — images and MP4 video
export function MediaUploader({ value, onChange, kind = 'image', label }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const ref = useRef(null)
  async function pick(e) {
    const f = e.target.files?.[0]; if (!f) return
    setBusy(true); setErr('')
    try { onChange(await uploadMedia(f)) } catch (x) { setErr(x.message || 'Upload failed') }
    setBusy(false); if (ref.current) ref.current.value = ''
  }
  const isVideo = kind === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(value || '')
  return (
    <div>
      {label && <span className="text-xs text-muted block mb-1">{label}</span>}
      {value && (isVideo ? <video src={value} controls className="w-full max-w-xs rounded border border-border mb-2" /> : <img src={value} alt="" className="h-24 rounded border border-border mb-2 object-cover" />)}
      <div className="flex gap-2 flex-wrap">
        <Btn onClick={() => ref.current?.click()} disabled={busy}>{busy ? 'Uploading…' : value ? 'Replace' : kind === 'video' ? 'Upload MP4 video' : 'Upload image'}</Btn>
        {value && <Btn variant="danger" onClick={() => onChange('')}>Remove</Btn>}
      </div>
      <input ref={ref} type="file" accept={kind === 'video' ? 'video/mp4,video/*' : kind === 'image' ? 'image/*' : 'image/*,video/mp4,video/*'} onChange={pick} className="hidden" />
      <input className={cx(inputCls, 'mt-2')} placeholder={kind === 'video' ? 'or paste a video URL (https://…mp4)' : 'or paste a URL'} value={value || ''} onChange={(e) => onChange(e.target.value)} />
      {err && <p className="text-red-400 text-xs mt-1">{err}</p>}
    </div>
  )
}

export function useToast() { return useAdmin().toast }
