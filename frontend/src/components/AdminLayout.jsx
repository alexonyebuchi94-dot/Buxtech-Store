import { useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Logo from './Logo.jsx'
import { api, clearToken, getToken } from '../admin/api.js'
import { AdminCtx } from '../admin/ui.jsx'

// Separate admin shell: sidebar + top bar. No storefront links. The login page ("/admin") has no chrome.
const NAV = [
  ['dashboard', 'Dashboard', '/admin/dashboard', '▦'],
  ['orders', 'Orders', '/admin/orders', '🧾'],
  ['products', 'Products', '/admin/products', '📦'],
  ['categories', 'Categories', '/admin/categories', '🗂'],
  ['inventory', 'Inventory', '/admin/inventory', '📊'],
  ['shipping', 'Shipping', '/admin/shipping', '🚚'],
  ['customers', 'Customers', '/admin/customers', '👥'],
  ['payments', 'Payments', '/admin/payments', '💳'],
  ['reviews', 'Reviews', '/admin/reviews', '⭐'],
  ['promos', 'Promo Codes', '/admin/promos', '🏷'],
  ['content', 'Website Content', '/admin/content', '🖼'],
  ['support', 'Customer Service', '/admin/support', '💬'],
  ['analytics', 'Analytics', '/admin/analytics', '📈'],
  ['settings', 'Settings & Staff', '/admin/settings', '⚙'],
]

export default function AdminLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isLogin = pathname === '/admin' || pathname === '/admin/'
  const [user, setUser] = useState(null)
  const [open, setOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState(null)

  const toast = useCallback((msg, type = 'ok') => { setToastMsg({ msg, type, id: Date.now() }) }, [])
  useEffect(() => { if (!toastMsg) return; const t = setTimeout(() => setToastMsg(null), 3000); return () => clearTimeout(t) }, [toastMsg])

  const logout = useCallback(() => { clearToken(); setUser(null); navigate('/admin') }, [navigate])
  useEffect(() => { const h = () => logout(); window.addEventListener('admin-logout', h); return () => window.removeEventListener('admin-logout', h) }, [logout])
  useEffect(() => {
    if (isLogin) return
    if (!getToken()) { navigate('/admin'); return }
    if (!user) api('/api/admin/me').then((d) => setUser(d.user)).catch(() => logout())
  }, [isLogin, user, navigate, logout])
  useEffect(() => setOpen(false), [pathname])

  if (isLogin) return <div className="min-h-screen bg-base"><Outlet context={{ setUser }} /></div>
  if (!user) return <div className="min-h-screen bg-base flex items-center justify-center text-muted text-sm">Loading admin…</div>

  const allowed = NAV.filter(([k]) => user.areas.includes(k))
  const link = ({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive ? 'bg-cyan/10 text-cyan border border-cyan/30' : 'text-muted hover:text-ink hover:bg-base border border-transparent'}`

  return (
    <AdminCtx.Provider value={{ user, toast, logout }}>
      <div className="min-h-screen bg-base flex">
        {open && <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setOpen(false)} />}
        <aside className={`fixed lg:sticky top-0 z-50 h-screen w-64 shrink-0 bg-surface border-r border-border flex flex-col transition-transform ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <div className="flex items-center gap-2 px-5 py-4 border-b border-border font-display text-xl text-ink tracking-wider">
            <Logo size={24} />BUX<span className="text-cyan">TECH</span>
            <span className="text-muted text-xs font-sans tracking-normal ml-1">Admin</span>
          </div>
          <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Admin sections">
            {allowed.map(([k, label, to, icon]) => <NavLink key={k} to={to} className={link}><span className="w-5 text-center">{icon}</span>{label}</NavLink>)}
          </nav>
          <div className="p-4 border-t border-border text-xs text-muted">
            <div className="text-ink text-sm">{user.name}</div>{user.role}
            <button onClick={logout} className="block mt-3 text-cyan hover:underline">Log out</button>
          </div>
        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
          <header className="lg:hidden sticky top-0 z-30 bg-base/90 backdrop-blur border-b border-border flex items-center justify-between px-4 py-3">
            <button onClick={() => setOpen(true)} aria-label="Open menu" className="w-9 h-9 border border-border rounded text-ink">☰</button>
            <span className="font-display text-ink tracking-wider">BUX<span className="text-cyan">TECH</span> <span className="text-muted text-xs font-sans">Admin</span></span>
            <button onClick={logout} className="text-xs text-muted">Log out</button>
          </header>
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[90rem] w-full mx-auto"><Outlet /></main>
        </div>
        {toastMsg && <div key={toastMsg.id} className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] bg-surface border rounded-full px-5 py-2.5 text-sm shadow-glow ${toastMsg.type === 'err' ? 'border-red-400/50 text-red-300' : 'border-cyan/40 text-ink'}`}>{toastMsg.msg}</div>}
      </div>
    </AdminCtx.Provider>
  )
}
