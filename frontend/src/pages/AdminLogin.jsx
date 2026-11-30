import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import { api, setToken } from '../admin/api.js'

export default function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const ctx = useOutletContext()

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const d = await api('/api/admin/login', { method: 'POST', body: { username, password } })
      setToken(d.token); ctx?.setUser?.(d.user)
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.message || 'Could not log in')
    } finally { setLoading(false) }
  }

  const input = 'w-full bg-surface border border-border rounded px-4 py-3 text-ink focus:border-cyan outline-none'
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <Logo size={44} />
          <h1 className="font-display text-3xl text-ink mt-4 tracking-wide">BUX<span className="text-cyan">TECH</span> ADMIN</h1>
          <p className="text-muted text-sm mt-1">Sign in to manage your store</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 bg-surface border border-border rounded-xl p-6">
          <input type="text" required autoFocus autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" aria-label="Username" className={input} />
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" aria-label="Password" className={input} />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-cyan text-base font-semibold py-3 rounded shadow-glow hover:shadow-glowStrong transition-shadow disabled:opacity-50">{loading ? 'Signing in…' : 'Log In'}</button>
        </form>
      </div>
    </div>
  )
}
