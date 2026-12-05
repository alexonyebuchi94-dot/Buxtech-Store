import { site } from '../lib/site.js'

// The Rekdot mark (R with cart). Admins can still swap it from the portal via site.store.logo.
export default function Logo({ size = 32 }) {
  const src = site.store.logo || '/rekdot-mark.png'
  return <img src={src} alt={site.store.name} height={size} style={{ height: size, width: 'auto' }} className="object-contain" />
}
