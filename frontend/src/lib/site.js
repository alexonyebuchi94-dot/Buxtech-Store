// Admin-controlled site settings. Defaults match the original storefront text, so
// nothing changes visibly until an admin edits it in the portal. Filled in at
// startup from /api/public/bootstrap (see lib/catalog.js).
export const site = {
  store: {
    name: 'Rekdot', logo: '', email: 'support@rekdot.com.ng', phone: '+2348123590484', whatsapp: '2348123590484', address: 'Lagos, Nigeria',
    instagram: 'https://www.instagram.com/', facebook: 'https://www.facebook.com/', x: 'https://x.com/', tiktok: 'https://www.tiktok.com/',
  },
  content: {
    banner: 'Free delivery on orders over ₦150,000 · Use REKDOT10 for 10% off',
    heroHeadline: 'Technology that\nmoves you\nforward.',
    heroDescription: 'Discover laptops, desktops, smart gadgets and gaming gear selected for the way you work, create and play.',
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
  reviews: { autoApprove: false },
}

export function applyConfig(cfg = {}) {
  for (const k of Object.keys(site)) {
    if (!cfg[k]) continue
    for (const [kk, v] of Object.entries(cfg[k])) {
      if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(site[k][kk] ||= {}, v)
      else if (v !== undefined && v !== null) site[k][kk] = v
    }
  }
}
export const contact = () => ({ whatsapp: site.store.whatsapp, phone: site.store.phone, email: site.store.email })
