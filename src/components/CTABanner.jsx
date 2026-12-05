import { Link } from 'react-router-dom'

export default function CTABanner() {
  return (
    <section className="dark-scope bg-violet text-white">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 py-14 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl leading-tight">Ready to upgrade your setup?</h2>
          <p className="text-white/80 mt-2">Free delivery over ₦150,000. Pay securely with Paystack.</p>
        </div>
        <Link to="/shop" className="self-start md:self-auto bg-white text-[#0B2A6B] font-semibold px-8 py-3.5 rounded-lg hover:bg-white/90 transition-colors whitespace-nowrap">
          Browse the catalog
        </Link>
      </div>
    </section>
  )
}
