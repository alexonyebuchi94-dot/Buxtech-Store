import { site } from '../lib/site.js'

export default function Logo({ size = 32 }) {
  // Brand mark is a custom Rekdot monogram; it does not depend on legacy admin assets.
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={site.store.name}
    >
      <rect x="1" y="1" width="38" height="38" rx="3" fill="#101722" stroke="#7897C8" strokeWidth="1" />
      <path d="M10 9H22.2C28.1 9 31 12.1 31 17.1C31 20.7 29.1 23.1 25.8 24.2L31.5 31H24.4L19.4 24.8H16.4V31H10V9Z" fill="#F4F5F7" />
      <path d="M16.4 14.8V19.5H21.8C23.6 19.5 24.5 18.7 24.5 17.1C24.5 15.6 23.6 14.8 21.8 14.8H16.4Z" fill="#7897C8" />
    </svg>
  )
}
