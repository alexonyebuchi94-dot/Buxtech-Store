import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { fetchProducts } from '../api/products.js'
import { categories } from '../data/products.js'
import { naira } from '../lib/config.js'
import RotatingWords from './RotatingWords.jsx'

const assurances = ['Brand new and sealed', '1-year warranty', 'Tracked delivery across Nigeria']

function Tile({ cat, info, className = '', large = false }) {
  return (
    <Link to={`/shop?category=${cat.slug}`} className={`group relative overflow-hidden rounded-xl bg-surface border border-border ${className}`}>
      {info?.image && (
        <img src={info.image} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#060A14]/90 via-[#060A14]/25 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 text-white">
        <div className={`font-display ${large ? 'text-2xl sm:text-3xl' : 'text-[1rem] sm:text-xl'}`}>{cat.name}</div>
        {info?.from != null && <div className="text-xs sm:text-sm text-white/80 mt-0.5">From {naira(info.from)}</div>}
      </div>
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
    <section className="relative overflow-hidden bg-base">
      {/* One diagonal slab, taken from the slash in the Rekdot logo */}
      <div aria-hidden className="hidden lg:block absolute top-0 right-0 h-full w-[56%] bg-violet" style={{ clipPath: 'polygon(16% 0, 100% 0, 100% 100%, 0 100%)' }} />

      <div className="relative max-w-[90rem] mx-auto px-4 sm:px-6 py-10 lg:py-16 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-14 items-center">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl leading-[1.05] text-ink">
            Your one-stop<br className="hidden sm:block" /> gadget store.
          </h1>
          <RotatingWords className="mt-4" />
          <p className="text-muted text-lg max-w-md mt-4">
            Laptops, desktops, tech gadgets and gaming gear. Every item is new and sealed, and we deliver across Nigeria.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link to="/shop" className="bg-cyan text-base font-semibold px-7 py-3.5 rounded-lg hover:brightness-110 transition">Shop all products</Link>
            <Link to="/home#flash-sale" className="border border-border text-ink font-semibold px-7 py-3.5 rounded-lg hover:border-cyan hover:text-cyan transition-colors">See today’s deals</Link>
          </div>
          <ul className="mt-8 space-y-2 text-sm text-muted">
            {assurances.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-cyan shrink-0" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-3 grid-rows-[1.3fr_1fr] gap-3 sm:gap-4 h-[380px] sm:h-[480px] lg:h-[500px]">
          {a && <Tile cat={a} info={info[a.slug]} large className="col-span-3" />}
          {b && <Tile cat={b} info={info[b.slug]} />}
          {c && <Tile cat={c} info={info[c.slug]} />}
          {d && <Tile cat={d} info={info[d.slug]} />}
        </div>
      </div>
    </section>
  )
}
