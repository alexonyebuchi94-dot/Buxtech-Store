import { useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../lib/site.js'
export default function AnnouncementBar() {
  const [show, setShow] = useState(true)
  if (!show) return null
  return (
    <div className="dark-scope bg-violet text-white text-xs sm:text-sm text-center px-8 py-2 relative">
      <span className="font-semibold">{site.content.banner}</span> · <Link to="/home#flash-sale" className="underline font-semibold">Shop the flash sale</Link>
      <button onClick={() => setShow(false)} aria-label="Dismiss" className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100">✕</button>
    </div>
  )
}
