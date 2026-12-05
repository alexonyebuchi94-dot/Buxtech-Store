import { Link } from 'react-router-dom'
import RotatingWords from './RotatingWords.jsx'

const assurances = ['Brand new and sealed', '1-year warranty', 'Tracked delivery across Nigeria']

export default function Hero() {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-5rem)] items-center justify-center overflow-hidden bg-base px-5 py-16 sm:px-8 lg:min-h-[calc(100svh-5.5rem)]">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan/[.055] blur-[110px]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center text-center">
        <div className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[.025] px-4 py-2 text-[10px] font-semibold tracking-[.24em] text-white/65 sm:mb-10 sm:text-[11px]">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_12px_rgba(10,149,255,.8)]" />
          THE REKDOT COLLECTION
        </div>

        <h1 className="hero-serif max-w-5xl text-[clamp(3.2rem,8.5vw,7.4rem)] leading-[.98] tracking-[-.055em] text-white">
          Technology that
          <span className="mt-1 block text-white/90">moves you forward.</span>
        </h1>

        <RotatingWords className="mt-7 sm:mt-9" />

        <p className="mt-6 max-w-2xl text-sm leading-7 text-muted sm:text-base sm:leading-8">
          Discover laptops, desktops, smart gadgets and gaming gear selected for the way you work, create and play.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3 sm:mt-10">
          <Link to="/shop" className="rounded-lg bg-cyan px-7 py-3.5 text-sm font-bold text-[#04101d] shadow-[0_10px_28px_rgba(10,149,255,.2)] transition hover:-translate-y-0.5 hover:brightness-110">
            Explore the store <span aria-hidden>↗</span>
          </Link>
          <Link to="/home" className="rounded-lg border border-white/15 bg-white/[.025] px-7 py-3.5 text-sm font-semibold text-white/85 transition hover:border-cyan/50 hover:text-cyan">
            Discover what’s new
          </Link>
        </div>

        <ul className="mt-10 flex flex-wrap justify-center gap-x-7 gap-y-3 text-[11px] text-white/45 sm:mt-12 sm:text-xs">
          {assurances.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span aria-hidden className="h-1 w-1 rounded-full bg-cyan/80" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
