import { business } from '../data/business.js'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {})
  const method = (options.method || 'GET').toUpperCase()
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = document.cookie.split('; ').find((entry) => entry.startsWith('csrf_token='))?.split('=').slice(1).join('=')
    if (csrf) headers.set('X-CSRF-Token', decodeURIComponent(csrf))
  }
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    method,
    headers,
    body: options.body && !(options.body instanceof FormData) ? JSON.stringify(options.body) : options.body,
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.detail || `Request failed (${response.status})`)
  }
  if (response.status === 204) return null
  return response.json()
}

export const companyPlaceholder = {
  legal_name: business.name, phone: '7708679501', whatsapp: '7708679501', email: 'wwnwealwirenetting@gmail.com', address: business.address, city: business.city, working_hours: '', map_embed_url: business.mapUrl, about: '',
}

export const whatsappLink = (number, message) => {
  const digits = (number || '').replace(/\D/g, '')
  if (!digits) return null
  const indianNumber = digits.startsWith('91') ? digits : `91${digits}`
  return `https://wa.me/${indianNumber}?text=${encodeURIComponent(message)}`
}