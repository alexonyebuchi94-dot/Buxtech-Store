import { API_BASE, DEMO } from './config.js'
import { setCatalog } from '../data/products.js'
import { applyConfig } from './site.js'

// Pulls products, categories and site settings the admin manages. If the backend is
// unreachable the built-in placeholder catalog stays in place.
export async function loadCatalog() {
  if (DEMO) return false
  try {
    const ctl = new AbortController()
    const t = setTimeout(() => ctl.abort(), 60000)
    const res = await fetch(`${API_BASE}/api/public/bootstrap`, { signal: ctl.signal })
    clearTimeout(t)
    if (!res.ok) return false
    const data = await res.json()
    if (!Array.isArray(data.products)) return false
    setCatalog(data)
    applyConfig(data.config)
    return true
  } catch { return false }
}
