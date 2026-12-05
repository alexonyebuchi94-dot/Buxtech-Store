import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { fetchProducts } from '../api/products.js'
import { categories } from '../data/products.js'
import { naira } from '../lib/config.js'
import RotatingWords from './RotatingWords.jsx'

const assurances = ['Brand new and sealed', '1-year warranty', 'Tracked delivery across Nigeria']

function Tile({ cat, info, className = '', large = false }) {
  return (
    <Link to={`/shop?category=${cat.slug}`} className={`group relative min-h-0 overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-[0_18px_50px_rgba(0,0,0,.22)] ${className}`}>
      {info?.image && (
        <img src={info.image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#050914]/95 via-[#050914]/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 lg:p-6 text-white">
        <div className={`font-display ${large ? 'text-2xl sm:text-3xl lg:text-4xl' : 'text-base sm:text-lg lg:text-xl'}`}>{cat.name}</div>
        {info?.from != null && <div className="mt-1 text-xs sm:text-sm text-white/80">From {naira(info.from)}</div>}
        <div className="mt-2 inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-wide text-white/80 transition-colors group-hover:text-white">EXPLORE <span aria-hidden>↗</span></div>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10 transition group-hover:ring-cyan/60" />
    </Link>
  )
}

export default function Hero() {
  const [info, setInfo] = useState({})

  useEffect(() => {
    fetchProducts()
      .then((all) => {
        const next = {}
        for (const c of categories) {
          const inCat = all.filter((p) => p.category === c.slug)
          if (!inCat.length) continue
          const pick = inCat.find((p) => p.featured && p.images?.[0]) || inCat.find((p) => p.images?.[0])
          next[c.slug] = { image: pick?.images?.[0], from: Math.min(...inCat.map((p) => p.price)) }
        }
        setInfo(next)
      })
      .catch(() => {})
  }, [])

  const [a, b, c, d] = categories

  return (
    <section className="relative isolate overflow-hidden bg-base">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-48 h-[34rem] w-[34rem] rounded-full bg-cyan/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-violet/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-[96rem] items-center gap-9 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-12 lg:px-8 lg:py-16">
        <div className="max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan/25 bg-cyan/5 px-3.5 py-1.5 text-[10px] font-bold tracking-[.2em] text-cyan sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_12px_rgba(10,149,255,.8)]" />
            THE REKDOT COLLECTION
          </div>
          <h1 className="font-display text-[2.65rem] leading-[1.04] tracking-tight text-ink sm:text-6xl xl:text-[4.5rem]">
            Technology<br className="hidden sm:block" /> that moves<br className="hidden sm:block" /> you forward.
          </h1>
          <RotatingWords className="mt-4" />
          <p className="mt-5 max-w-lg text-base leading-7 text-muted sm:text-lg">
            Discover laptops, desktops, smart gadgets and gaming gear selected for the way you work, create and play.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className="rounded-lg bg-cyan px-7 py-3.5 text-sm font-bold text-[#04101d] shadow-[0_10px_28px_rgba(10,149,255,.22)] transition hover:-translate-y-0.5 hover:brightness-110">Explore the store <span aria-hidden>↗</span></Link>
            <Link to="/home" className="rounded-lg border border-border bg-surface/60 px-7 py-3.5 text-sm font-semibold text-ink transition hover:border-cyan hover:text-cyan">Discover what’s new</Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted sm:text-sm">
            {assurances.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="shrink-0 text-cyan" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div aria-hidden className="absolute -inset-3 rounded-[2rem] border border-white/5 bg-white/[.015] sm:-inset-4" />
          <div className="relative grid h-[430px] grid-cols-2 grid-rows-2 gap-3 sm:h-[520px] sm:gap-4 lg:h-[590px]">
            {a && <Tile cat={a} info={info[a.slug]} large className="row-span-2" />}
            <div className="grid min-h-0 grid-rows-2 gap-3 sm:gap-4">
              {b && <Tile cat={b} info={info[b.slug]} />}
              {c && <Tile cat={c} info={info[c.slug]} />}
            </div>
            {d && <Tile cat={d} info={info[d.slug]} className="col-span-2 min-h-[130px] sm:min-h-0" />}
          </div>
          <div className="pointer-events-none absolute -bottom-5 right-5 hidden rounded-xl border border-white/10 bg-[#080f1d]/90 px-4 py-3 shadow-2xl backdrop-blur sm:block">
            <div className="text-[10px] font-semibold tracking-[.18em] text-muted">SHOP WITH CONFIDENCE</div>
            <div className="mt-1 text-sm font-semibold text-white">Your next upgrade starts here.</div>
          </div>
        </div>
      </div>
    </section>
  )
}
