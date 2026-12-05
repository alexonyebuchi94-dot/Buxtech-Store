const items = [
  { label: 'Genuine products', detail: 'New and sealed, no fakes', d: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3zM9 12l2.2 2.2L15.5 10' },
  { label: 'Tracked delivery', detail: 'Across Nigeria', d: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z' },
  { label: 'Paystack checkout', detail: 'Card, transfer or USSD', d: 'M4 6h16v12H4zM4 10h16M7 15h3' },
  { label: '7-day returns', detail: 'Faulty or wrong item', d: 'M4 12a8 8 0 108-8M4 4v5h5' },
]

export default function TrustStrip() {
  return (
    <section className="max-w-[90rem] mx-auto px-4 sm:px-6 py-14">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8 border-y border-border py-8">
        {items.map((item) => (
          <div key={item.label} className="flex items-start gap-3">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-cyan shrink-0 mt-0.5" aria-hidden><path d={item.d} /></svg>
            <div>
              <div className="text-ink font-semibold text-sm">{item.label}</div>
              <div className="text-muted text-sm mt-0.5">{item.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
