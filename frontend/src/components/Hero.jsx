import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { fetchProducts } from '../api/products.js'
import { categories } from '../data/products.js'
import { naira } from '../lib/config.js'

const CATEGORY_LABELS = { laptop: 'Laptops', desktop: 'Desktops', 'tech-gadgets': 'Tech gadgets', 'gaming-gadgets': 'Gaming gear' }

const assurances = [
  { title: 'New and sealed', detail: 'Products supplied in original condition' },
  { title: '1-year warranty', detail: 'Clear after-sales support' },
  { title: 'Delivery across Nigeria', detail: 'Dispatch from Lagos' },
]

function CategoryTile({ category, info, featured = false }) {
  return (
    <Link
      to={`/shop?category=${category.slug}`}
      className={`rekdot-category group relative min-h-[150px] sm:min-h-[190px] overflow-hidden border border-white/10 bg-[#111a29] ${featured ? 'rekdot-category-featured' : ''}`}
    >
      {info?.image && (
        <img
          src={info.image}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#050a12]/95 via-[#050a12]/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5 text-white">
        <div>
          <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[.18em] text-blue-200/80">Explore category</span>
          <h2 className={`font-display leading-tight ${featured ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'}`}>{CATEGORY_LABELS[category.slug] || category.name}</h2>
          {info?.from != null && <p className="mt-1 text-xs text-white/75">From {naira(info.from)}</p>}
        </div>
        <span aria-hidden="true" className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center border border-white/35 text-lg transition-all group-hover:border-blue-300 group-hover:bg-blue-500">↗</span>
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
      <div className="mx-auto grid max-w-[88rem] items-center gap-9 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,.82fr)_minmax(0,1.18fr)] lg:gap-14 lg:py-16">
        <div className="max-w-xl">
          <p className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.22em] text-blue-400">
            <span className="h-px w-8 bg-blue-500" /> Rekdot · Technology store
          </p>
          <h1 className="font-display text-[2.65rem] font-bold leading-[1.04] tracking-[-.045em] text-ink sm:text-6xl xl:text-[4.25rem]">
            The right tech.<br />No guesswork.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-muted sm:text-lg sm:leading-8">
            Shop laptops, desktops, accessories and gaming gear. New and sealed products, clear prices and delivery across Nigeria.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/shop" className="inline-flex min-h-12 items-center justify-center bg-blue-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-500">
              Shop the collection <span className="ml-3 text-lg" aria-hidden="true">→</span>
            </Link>
            <Link to="/about" className="inline-flex min-h-12 items-center justify-center border border-border px-6 text-sm font-semibold text-ink transition-colors hover:border-blue-500 hover:text-blue-400">
              About Rekdot
            </Link>
          </div>
          <div className="mt-9 grid gap-4 border-t border-border pt-6 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {assurances.map((item) => (
              <div key={item.title}>
                <p className="text-xs font-semibold text-ink">{item.title}</p>
                <p className="mt-1 text-[11px] leading-5 text-muted">{item.detail}</p>
              </div>
            ))}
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
