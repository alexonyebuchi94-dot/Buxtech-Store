const reasons = [
  { title: 'Real stock, shipped fast', text: 'What you see is what we have. Orders ship within 24 hours of confirmation.' },
  { title: 'Fair Nigerian prices', text: 'Priced for the Nigerian market from day one, with no import markup guesswork.' },
  { title: 'A real person to talk to', text: 'Our assistant answers instantly, and a team member is one tap away. We reply the same day.' },
  { title: '12-month warranty', text: 'Every product carries a 12-month warranty. See the warranty policy for details.' },
]

export default function WhyShopWithUs() {
  return (
    <section className="max-w-[90rem] mx-auto px-4 sm:px-6 pb-16">
      <div className="grid lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-8 lg:gap-14">
        <h2 className="font-display text-3xl sm:text-4xl text-ink leading-tight">Why people shop with Rekdot</h2>
        <dl className="grid sm:grid-cols-2 gap-x-10 gap-y-8">
          {reasons.map((r) => (
            <div key={r.title} className="border-l-2 border-cyan pl-5">
              <dt className="text-ink font-semibold text-lg">{r.title}</dt>
              <dd className="text-muted mt-1.5 leading-relaxed">{r.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
