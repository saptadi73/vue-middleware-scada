import { BASE_URL } from './base.utils'

// Disimpan per tab dan hilang saat tab ditutup. Jangan pernah menaruh key ini
// di build frontend, karena semua orang di jaringan bisa membacanya.
const KEY_STORAGE = 'middleware-api-key'

const send = (path, options) => {
  const headers = { ...(options.headers || {}) }
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }
  const apiKey = sessionStorage.getItem(KEY_STORAGE)
  if (apiKey) headers['X-API-Key'] = apiKey

  return fetch(`${BASE_URL}${path}`, { ...options, headers })
}

export const callMiddleware = async (path, options = {}) => {
  let response = await send(path, options)

  // 401 ditolak sebelum aksi dijalankan, jadi aman diulang sekali.
  if (response.status === 401) {
    sessionStorage.removeItem(KEY_STORAGE)
    const apiKey = window.prompt('Masukkan API key middleware')?.trim()
    if (apiKey) {
      sessionStorage.setItem(KEY_STORAGE, apiKey)
      response = await send(path, options)
      if (response.status === 401) sessionStorage.removeItem(KEY_STORAGE)
    }
  }

  const payload = response.status === 204 ? null : await response.json()
  if (!response.ok || payload?.status === 'error') {
    throw new Error(payload?.detail || payload?.message || 'Middleware request failed')
  }
  return payload
}
