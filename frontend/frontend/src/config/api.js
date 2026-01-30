/**
 * Configuration API - URLs de base pour l'API backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export const API_CONFIG = {
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
}

export const API_ENDPOINTS = {
  // Books
  books: {
    list: `${API_BASE_URL}/books`,
    create: `${API_BASE_URL}/books`,
    batch: `${API_BASE_URL}/books/batch`,
    search: `${API_BASE_URL}/books/search`,
    stats: `${API_BASE_URL}/books/stats`,
    getById: (id) => `${API_BASE_URL}/books/${id}`,
    update: (id) => `${API_BASE_URL}/books/${id}`,
    delete: (id) => `${API_BASE_URL}/books/${id}`
  },
  
  // Orders
  orders: {
    list: `${API_BASE_URL}/orders`,
    create: `${API_BASE_URL}/orders`,
    stats: `${API_BASE_URL}/orders/stats`,
    getById: (id) => `${API_BASE_URL}/orders/${id}`,
    confirm: (id) => `${API_BASE_URL}/orders/${id}/confirm`,
    cancel: (id) => `${API_BASE_URL}/orders/${id}/cancel`
  },
  
  // Events
  events: {
    list: `${API_BASE_URL}/events`,
    create: `${API_BASE_URL}/events`,
    stats: `${API_BASE_URL}/events/stats`,
    open: `${API_BASE_URL}/events/open`,
    getById: (id) => `${API_BASE_URL}/events/${id}`,
    close: (id) => `${API_BASE_URL}/events/${id}/close`,
    delete: (id) => `${API_BASE_URL}/events/${id}`
  }
}
