import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { fetchProducts } from '../api/products.js'
import { categories } from '../data/products.js'
import { naira } from '../lib/config.js'
import { site } from '../lib/site.js'
import RotatingWords from './RotatingWords.jsx'

const assurances = ['Brand new and sealed', '1-year warranty', 'Tracked delivery across Nigeria']

function Tile({ cat, info, className = '', large = false, index = '01' }) {
  return (
    <Link
      to={`/shop?category=${cat.slug}`}
      className={`group relative isolate min-h-0 overflow-hidden rounded-[1.6rem] border border-white/[.11] bg-[linear-gradient(145deg,#111c30_0%,#080e1a_58%,#060a12_100%)] shadow-[0_24px_65px_rgba(0,0,0,.34)] transition duration-500 hover:-translate-y-1 hover:border-cyan/45 hover:shadow-[0_30px_75px_rgba(0,0,0,.48)] ${className}`}
    >
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-cyan/[.12] blur-[65px] transition duration-700 group-hover:bg-cyan/[.2]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,.055),transparent_38%,rgba(10,149,255,.035))]" />
      {info?.image ? (
        <img
          src={info.image}
          alt=""
          loading="lazy"
          className={`absolute inset-x-3 top-3 h-[calc(100%-7.5rem)] w-[calc(100%-1.5rem)] object-contain p-2 drop-shadow-[0_22px_28px_rgba(0,0,0,.38)] transition-transform duration-700 ease-out group-hover:scale-[1.045] ${large ? 'sm:inset-x-5 sm:top-5 sm:h-[calc(100%-9rem)] sm:w-[calc(100%-2.5rem)] sm:p-4' : ''}`}
        />
      ) : (
        <div aria-hidden className="absolute inset-x-5 top-8 h-[58%] rounded-full bg-cyan/[.06] blur-2xl" />
      )}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#060b15] via-[#060b15]/95 to-transparent" />
      <div className="absolute left-4 top-4 flex items-center gap-2 sm:left-5 sm:top-5">
        <span className="h-px w-5 bg-cyan/80" />
        <span className="text-[9px] font-semibold tracking-[.22em] text-white/55">REKDOT / {index}</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5 lg:p-6">
        <div className="min-w-0">
          <div className={`font-display leading-tight tracking-[-.025em] text-white ${large ? 'text-2xl sm:text-3xl lg:text-4xl' : 'text-base sm:text-lg lg:text-xl'}`}>{cat.name}</div>
          {info?.from != null && <div className="mt-1.5 text-[11px] font-medium text-white/55 sm:text-xs">From {naira(info.from)}</div>}
          <div className="mt-2.5 text-[9px] font-bold tracking-[.2em] text-cyan/90 transition-colors group-hover:text-white sm:text-[10px]">EXPLORE COLLECTION</div>
        </div>
        <span className="mb-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[.06] text-white/80 transition duration-300 group-hover:border-cyan/60 group-hover:bg-cyan group-hover:text-[#06101d]">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M7 17 17 7M7 7h10v10" /></svg>
        </span>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.6rem] ring-1 ring-inset ring-white/[.06]" />
    </Link>
  )
}

export default function Hero() {
  const [info, setInfo] = useState({})

  useEffect(() => {
    fetchProducts()
      .then((all) => {
        const next = {}
        for (const category of categories) {
          const inCat = all.filter((p) => p.category === category.slug)
          if (!inCat.length) continue
          const pick = inCat.find((p) => p.featured && p.images?.[0]) || inCat.find((p) => p.images?.[0])
          next[category.slug] = { image: pick?.images?.[0], from: Math.min(...inCat.map((p) => p.price)) }
        }
        setInfo(next)
      })
      .catch(() => {})
  }, [])

  const [a, b, c, d] = categories
  const headline = site.content.heroHeadline || 'Technology that\nmoves you\nforward.'
  const description = site.content.heroDescription || 'Discover laptops, desktops, smart gadgets and gaming gear selected for the way you work, create and play.'

  return (
    <section className="relative isolate overflow-hidden bg-base">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-48 h-[34rem] w-[34rem] rounded-full bg-cyan/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-violet/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-[96rem] items-center gap-9 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-12 lg:px-8 lg:py-16">
        <div className="w-full max-w-none">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan/25 bg-cyan/5 px-3.5 py-1.5 text-[10px] font-bold tracking-[.2em] text-cyan sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_12px_rgba(10,149,255,.8)]" />
            THE REKDOT COLLECTION
          </div>
          <h1 className="hero-display w-full whitespace-pre-line text-[clamp(3.4rem,6.7vw,7rem)] leading-[0.98] tracking-[-0.045em] text-ink text-left">
            {headline}
          </h1>
          <RotatingWords className="mt-4" />
          <p className="mt-5 max-w-lg text-base leading-7 text-muted sm:text-lg">
            {description}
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

        <div className="relative dark-scope">
          <div aria-hidden className="absolute -inset-3 rounded-[2rem] border border-white/5 bg-white/[.015] sm:-inset-4" />
          <div className="relative grid h-[540px] grid-cols-[1.08fr_.92fr] gap-3 sm:h-[650px] sm:gap-4 lg:h-[740px]">
            {a && <Tile cat={a} info={info[a.slug]} large index="01" />}
            <div className="grid min-h-0 grid-rows-3 gap-3 sm:gap-4">
              {b && <Tile cat={b} info={info[b.slug]} index="02" />}
              {c && <Tile cat={c} info={info[c.slug]} index="03" />}
              {d && <Tile cat={d} info={info[d.slug]} index="04" />}
            </div>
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
