import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { fetchProducts } from '../api/products.js'
import { categories } from '../data/products.js'
import { naira } from '../lib/config.js'

const CATEGORY_LABELS = { laptop: 'Laptops', desktop: 'Desktops', 'tech-gadgets': 'Smart gadgets', 'gaming-gadgets': 'Gaming & play' }

function CategoryTile({ category, info, featured = false }) {
  const label = CATEGORY_LABELS[category.slug] || category.name
  return (
    <Link
      to={`/shop?category=${category.slug}`}
      aria-label={`Shop ${label}`}
      className={`rekdot-category group relative min-h-[150px] sm:min-h-[190px] overflow-hidden border border-white/10 bg-[#111a29] ${featured ? 'rekdot-category-featured' : ''}`}
    >
      {info?.image && (
        <img
          src={info.image}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#080d15]/90 via-[#080d15]/18 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5 text-white">
        <div>
          <h2 className={`font-display leading-tight font-semibold tracking-tight ${featured ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'}`}>{label}</h2>
          {info?.from != null && <p className="mt-2 text-xs text-white/75">Starting at {naira(info.from)}</p>}
        </div>
        <span aria-hidden="true" className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center border border-white/40 text-base transition-colors group-hover:bg-white group-hover:text-[#101722]">↗</span>
      </div>
    </Link>
  )
}

export default function Hero() {
  const [info, setInfo] = useState({})

  useEffect(() => {
    let active = true
    fetchProducts()
      .then((all) => {
        if (!active) return
        const next = {}
        for (const category of categories) {
          const inCategory = all.filter((product) => product.category === category.slug)
          if (!inCategory.length) continue
          const pick = inCategory.find((product) => product.featured && product.images?.[0]) || inCategory.find((product) => product.images?.[0])
          next[category.slug] = {
            image: pick?.images?.[0],
            from: Math.min(...inCategory.map((product) => product.price)),
          }
        }
        setInfo(next)
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  return (
    <section className="rekdot-hero border-b border-border bg-base">
      <div className="mx-auto grid max-w-[88rem] items-center gap-8 px-4 py-9 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,.72fr)_minmax(0,1.28fr)] lg:gap-12 lg:py-14">
        <div className="max-w-lg">
          <p className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.2em] text-blue-300">
            <span className="h-px w-7 bg-blue-400" /> Rekdot · Curated technology
          </p>
          <h1 className="font-display text-[2.55rem] font-semibold leading-[1.08] tracking-[-.04em] text-ink sm:text-5xl xl:text-[3.75rem]">
            Technology,<br /><span className="text-blue-300">chosen well.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-6 text-muted sm:text-base sm:leading-7">
            From everyday laptops to smarter setups and gaming gear, find the tech that fits your work and life—with clear prices and delivery across Nigeria.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link to="/shop" className="inline-flex min-h-11 items-center justify-center bg-[#7897C8] px-5 text-sm font-semibold text-[#0b111b] transition-colors hover:bg-[#91acd7]">
              Browse products <span className="ml-3" aria-hidden="true">→</span>
            </Link>
            <Link to="/about" className="inline-flex min-h-11 items-center justify-center border border-border px-5 text-sm font-medium text-ink transition-colors hover:border-blue-300">
              Our approach
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-5 text-xs text-muted">
            <span><span className="mr-2 text-blue-300">01</span>Product details upfront</span>
            <span><span className="mr-2 text-blue-300">02</span>Support after purchase</span>
            <span><span className="mr-2 text-blue-300">03</span>Nigeria-wide delivery</span>
          </div>
        </div>

        <div id="shop-by-category" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12">
          {categories.slice(0, 4).map((category, index) => (
            <div key={category.slug} className={index === 0 ? 'col-span-2 lg:col-span-7 lg:row-span-2' : 'col-span-1 lg:col-span-5'}>
              <CategoryTile category={category} info={info[category.slug]} featured={index === 0} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
