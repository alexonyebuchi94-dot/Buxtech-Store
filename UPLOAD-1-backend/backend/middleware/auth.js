import jwt from 'jsonwebtoken'

const SECRET = () => process.env.JWT_SECRET || 'dev-only-insecure-secret'

// ---- Admin roles & permissions -------------------------------------------
export const ROLES = ['Super Admin', 'Manager', 'Staff']
const AREAS = {
  Manager: ['dashboard', 'products', 'categories', 'orders', 'shipping', 'customers', 'payments', 'reviews', 'promos', 'inventory', 'content', 'support', 'analytics'],
  Staff: ['dashboard', 'orders', 'inventory', 'support'],
}
export const can = (role, area) => role === 'Super Admin' || (AREAS[role] || []).includes(area)
export const areasFor = (role) => (role === 'Super Admin' ? [...AREAS.Manager, 'settings', 'staff', 'keys'] : AREAS[role] || [])

export function signAdminToken(staff) {
  return jwt.sign({ kind: 'admin', sub: staff.id, name: staff.name, role: staff.role }, SECRET(), { expiresIn: '12h' })
}

function readAdmin(req) {
  // Legacy shared password header still works (acts as Super Admin) so existing tools keep working
  const key = req.headers['x-admin-key']
  if (key && process.env.ADMIN_PASSWORD && key === process.env.ADMIN_PASSWORD) return { id: 'legacy', name: 'Admin', role: 'Super Admin' }
  const header = req.headers['authorization'] || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return null
  try {
    const p = jwt.verify(token, SECRET())
    return p.kind === 'admin' ? { id: p.sub, name: p.name, role: p.role } : null
  } catch { return null }
}

// requireAdmin — any logged-in staff member. requirePerm('products') — staff allowed that area.
export function requireAdmin(req, res, next) {
  const admin = readAdmin(req)
  if (!admin) return res.status(401).json({ error: 'Unauthorized' })
  req.admin = admin
  next()
}
export const requirePerm = (area) => (req, res, next) => {
  const admin = readAdmin(req)
  if (!admin) return res.status(401).json({ error: 'Unauthorized' })
  if (!can(admin.role, area)) return res.status(403).json({ error: `Your role (${admin.role}) can’t access ${area}.` })
  req.admin = admin
  next()
}

// JWT-based auth for logged-in customers (email/password or Google signup).
export function requireCustomer(req, res, next) {
  const header = req.headers['authorization'] || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Not logged in' })
  try {
    const payload = jwt.verify(token, SECRET())
    if (payload.kind === 'admin') return res.status(401).json({ error: 'Invalid session' })
    req.userId = payload.sub
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' })
  }
}
