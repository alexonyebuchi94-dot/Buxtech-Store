// Admin-controlled site settings. Brand identity is fixed to Rekdot; operational
// settings (contact details, shipping, and content) remain editable in the admin.
export const site = {
  store: {
    name: 'Rekdot', logo: '', email: 'support@rekdot.com.ng', phone: '+2348123590484', whatsapp: '2348123590484', address: 'Lagos, Nigeria',
    instagram: 'https://www.instagram.com/', facebook: 'https://www.facebook.com/', x: 'https://x.com/', tiktok: 'https://www.tiktok.com/',
  },
  content: {
    banner: 'Explore the latest tech · Delivery across Nigeria',
    rotatingWords: ['Reliable.', 'Thoughtful.', 'Ready.', 'Connected.'],
    about: '',
    footer: 'Laptops, desktops, smart gadgets and gaming gear. Clear product details, straightforward service and delivery across Nigeria.',
    customerService: { intro: 'Start with our assistant for quick answers. If it cannot solve your problem, it will connect you with our team.', hours: '' },
    slides: [
      { type: 'video', title: 'Laptop Launch Week', sub: 'VIDEO 1 · PLACEHOLDER', src: '', to: '/shop?category=laptop' },
      { type: 'video', title: 'Build Your Dream Desktop', sub: 'VIDEO 2 · PLACEHOLDER', src: '', to: '/shop?category=desktop' },
      { type: 'flyer', title: 'Featured Offers', sub: 'FLYER 1 · PLACEHOLDER', src: '', to: '/home#flash-sale' },
      { type: 'video', title: 'Gadgets That Do More', sub: 'VIDEO 3 · PLACEHOLDER', src: '', to: '/shop?category=tech-gadgets' },
      { type: 'video', title: 'Level Up Your Setup', sub: 'VIDEO 4 · PLACEHOLDER', src: '', to: '/shop?category=gaming-gadgets' },
      { type: 'flyer', title: 'Delivery Across Nigeria', sub: 'FLYER 2 · PLACEHOLDER', src: '', to: '/shipping-policy' },
      { type: 'video', title: 'What’s New', sub: 'VIDEO 5 · PLACEHOLDER', src: '', to: '/shop' },
    ],
  },
  shipping: {
    fees: { lagos: 1800, abuja: 3000, portHarcourt: 4500, kano: 4500, other: 4500 },
    freeOver: 150000, freeKg: 2, perKg: 400,
    pickupEnabled: true, pickupAddress: 'Lagos, Nigeria — we’ll message you the exact pickup point',
    payOnDeliveryEnabled: true, onlineEnabled: true,
  },
  reviews: { autoApprove: false },
}

export function applyConfig(cfg = {}) {
  for (const k of Object.keys(site)) {
    if (!cfg[k]) continue
    for (const [kk, v] of Object.entries(cfg[k])) {
      if (k === 'store' && (kk === 'name' || kk === 'logo')) continue
      if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(site[k][kk] ||= {}, v)
      else if (v !== undefined && v !== null) site[k][kk] = v
    }
  }
  // A legacy admin configuration may still contain the previous store name/logo.
  // Keep the public storefront consistently branded without changing admin data.
  site.store.email = 'support@rekdot.com.ng'\n  site.store.name = 'Rekdot'
  site.store.logo = ''
}
export const contact = () => ({ whatsapp: site.store.whatsapp, phone: site.store.phone, email: site.store.email })
