import { API_BASE } from '../lib/config.js'

const KEY = 'buxtech_admin_token'
export const getToken = () => sessionStorage.getItem(KEY)
export const setToken = (t) => sessionStorage.setItem(KEY, t)
export const clearToken = () => sessionStorage.removeItem(KEY)

// All admin calls go through here: adds the login token, handles expiry.
export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken() || ''}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && !path.endsWith('/login')) { clearToken(); window.dispatchEvent(new Event('admin-logout')) }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}
