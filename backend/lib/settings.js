import { collection } from './collection.js'

const settingsCol = collection('settings')

// Defaults reproduce what the storefront already says today, so nothing
// changes visibly until an admin edits something.
export const DEFAULTS = {
  store: {
    name: 'Rekdot', logo: '', email: 'support@rekdot.com.ng', phone: '+2348123590484',
    whatsapp: '2348123590484', address: 'Lagos, Nigeria',
    instagram: 'https://www.instagram.com/', facebook: 'https://www.facebook.com/', x: 'https://x.com/', tiktok: 'https://www.tiktok.com/',
  },
  content: {
    banner: 'Explore the latest tech · Delivery across Nigeria',
    rotatingWords: ['Faster.', 'Smarter.', 'Sharper.', 'Unplugged.', 'Limitless.', 'Next-Gen.', 'Powered Up.', 'Wired.', 'Always On.', 'Future-Proof.', 'Zero Lag.', 'Turbo.', 'Online.', 'Upgraded.', 'Boundless.', 'Hyper.', 'Genius.', 'In Sync.', 'Overclocked.', 'Ahead.'],
    about: '',
    footer: 'Your trusted home for laptops, desktops, tech gadgets and gaming gear. Genuine products, honest prices and support that actually answers — delivered across Nigeria.',
    customerService: { intro: 'Start with our AI assistant for instant answers. If it can’t solve your problem, it hands you straight to a real person.', hours: '' },
    slides: [
      { type: 'video', title: 'Laptop Launch Week', sub: 'VIDEO 1 · PLACEHOLDER', src: '', to: '/shop?category=laptop' },
      { type: 'video', title: 'Build Your Dream Desktop', sub: 'VIDEO 2 · PLACEHOLDER', src: '', to: '/shop?category=desktop' },
      { type: 'flyer', title: 'Flash Sale · Up to 25% Off', sub: 'FLYER 1 · PLACEHOLDER', src: '', to: '/home#flash-sale' },
      { type: 'video', title: 'Gadgets That Do More', sub: 'VIDEO 3 · PLACEHOLDER', src: '', to: '/shop?category=tech-gadgets' },
      { type: 'video', title: 'Level Up Your Setup', sub: 'VIDEO 4 · PLACEHOLDER', src: '', to: '/shop?category=gaming-gadgets' },
      { type: 'flyer', title: 'Free Delivery Over ₦150,000', sub: 'FLYER 2 · PLACEHOLDER', src: '', to: '/shipping-policy' },
      { type: 'video', title: 'Unboxing: What’s New', sub: 'VIDEO 5 · PLACEHOLDER', src: '', to: '/shop' },
    ],
  },
  shipping: {
    fees: { lagos: 1800, abuja: 3000, portHarcourt: 4500, kano: 4500, other: 4500 },
    freeOver: 150000, freeKg: 2, perKg: 400,
    pickupEnabled: true, pickupAddress: 'Lagos, Nigeria — we’ll message you the exact pickup point',
    payOnDeliveryEnabled: true, onlineEnabled: true,
  },
  inventory: { lowStockThreshold: 5 },
  reviews: { autoApprove: false },
  abandonedCartMinutes: 30,
}

const merge = (a, b) => {
  if (Array.isArray(b) || b === null || typeof b !== 'object') return b === undefined ? a : b
  const out = { ...a }
  for (const k of Object.keys(b)) out[k] = k in a && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? merge(a[k], b[k]) : b[k]
  return out
}

let cache = null
export async function getSettings() {
  if (cache) return cache
  const saved = await settingsCol.get('main')
  cache = merge(DEFAULTS, saved?.data || {})
  // Enforce confirmed Rekdot contact details over legacy saved settings.
  cache.store.email = 'support@rekdot.com.ng'
  cache.store.name = 'Rekdot'
  cache.store.logo = ''

  // One-time cleanup of old Buxtech promo copy and legacy banner media saved
  // in MongoDB. Blank old slide sources so the public storefront never renders
  // the former brand's uploaded banners. Slide titles/links remain editable.
  let migrated = false
  if (typeof cache.content.banner === 'string' && /buxtech|bux10/i.test(cache.content.banner)) {
    cache.content.banner = DEFAULTS.content.banner
    migrated = true
  }
  if (Array.isArray(cache.content.slides)) {
    cache.content.slides = cache.content.slides.map((slide) => {
      if (slide?.src) {
        migrated = true
        return { ...slide, src: '' }
      }
      return slide
    })
  }
  if (migrated && saved) {
    await settingsCol.put({ ...saved, id: 'main', data: cache })
    console.log('[settings] Removed legacy Buxtech banner media and promo copy')
  }
  return cache
}
export async function saveSettings(patch) {
  const current = await getSettings()
  const next = merge(current, patch)
  await settingsCol.put({ id: 'main', data: next })
  cache = next
  return next
}

// Paystack keys: set by a Super Admin in the portal, falling back to env vars.
export async function getPaystackKeys() {
  const saved = (await settingsCol.get('paystack')) || {}
  return {
    secretKey: saved.secretKey || process.env.PAYSTACK_SECRET_KEY || '',
    publicKey: saved.publicKey || process.env.PAYSTACK_PUBLIC_KEY || '',
    fromPortal: Boolean(saved.secretKey),
  }
}
export async function savePaystackKeys({ publicKey, secretKey }) {
  const saved = (await settingsCol.get('paystack')) || { id: 'paystack' }
  await settingsCol.put({ ...saved, id: 'paystack', ...(publicKey !== undefined && publicKey !== '' ? { publicKey } : {}), ...(secretKey ? { secretKey } : {}) })
}

// What the public storefront may see (never keys)
export async function publicConfig() {
  const s = await getSettings()
  return { store: s.store, content: s.content, shipping: s.shipping, reviews: s.reviews }
}
