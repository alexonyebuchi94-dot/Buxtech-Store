import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { slideArt } from '../lib/placeholder.js'
import { Play } from './Icons.jsx'
import { site } from '../lib/site.js'

const HUES = [200, 255, 190, 175, 285, 215, 230]
const FALLBACK = [
  { title: 'Power Your Work', sub: 'Laptops and desktops for every ambition', to: '/shop?category=laptops' },
  { title: 'Level Up Your Setup', sub: 'Gaming gear built for your next move', to: '/shop?category=gaming' },
  { title: 'Smarter Everyday Tech', sub: 'Discover useful gadgets and accessories', to: '/shop?category=gadgets' },
  { title: 'Your Next Upgrade', sub: 'Explore the Rekdot collection', to: '/shop' },
]

export default function HomeSlider() {
  const configured = (site.content.slides || []).filter((s) => s && (s.src || s.title))
  const slides = configured.length ? configured : FALLBACK
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const touch = useRef(null)
  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => setI((n) => (n + 1) % slides.length), 5500)
    return () => clearInterval(timer)
  }, [paused, slides.length])
  const go = (n) => setI((n + slides.length) % slides.length)
  const s = slides[i % slides.length]
  return (
    <section className="relative mx-auto max-w-[96rem] px-4 pt-7 sm:px-6 lg:px-8"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - (touch.current ?? 0); if (Math.abs(d) > 50) go(i + (d < 0 ? 1 : -1)) }}
      aria-roledescription="carousel" aria-label="Featured videos and promotions">
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_18px_50px_rgba(0,0,0,.14)] sm:aspect-[21/8]">
        {slides.map((sl, idx) => (
          <Link key={idx} to={sl.to || '/shop'} tabIndex={idx === i ? 0 : -1}
            className={`absolute inset-0 transition-opacity duration-700 ${idx === i ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
            {sl.src && sl.type === 'video'
              ? <video src={sl.src} muted loop playsInline autoPlay className="h-full w-full object-cover" />
              : <img src={sl.src || slideArt(sl.title || 'Rekdot', sl.sub || '', HUES[idx % HUES.length], sl.type)} alt={sl.title || 'Rekdot promotion'} className="h-full w-full object-cover" />}
          </Link>
        ))}
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-border bg-base/80 px-3 py-1 text-[11px] font-mono-price text-cyan backdrop-blur">
          {s.type === 'video' ? <><Play width={11} height={11} /> VIDEO</> : 'PROMO'}
        </div>
        <button onClick={() => go(i - 1)} aria-label="Previous slide" className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-border bg-base/75 text-ink hover:text-cyan">‹</button>
        <button onClick={() => go(i + 1)} aria-label="Next slide" className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-border bg-base/75 text-ink hover:text-cyan">›</button>
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
          {slides.map((_, n) => <button key={n} onClick={() => setI(n)} aria-label={`Go to slide ${n + 1}`} className={`h-1.5 rounded-full transition-all ${n === i ? 'w-7 bg-cyan' : 'w-2.5 bg-ink/40 hover:bg-ink/70'}`} />)}
        </div>
      </div>
    </section>
  )
}
