/**
 * Service API - Gère toutes les requêtes HTTP vers le backend
 */

import { API_CONFIG } from '@/config/api.js'

/**
 * Classe de gestion des erreurs API
 */
export class APIError extends Error {
  constructor(message, status, data) {
    super(message)
    this.status = status
    this.data = data
    this.name = 'APIError'
  }
}

/**
 * Effectue une requête HTTP générique
 * @param {string} url - URL de la requête
 * @param {object} options - Options (method, body, headers, etc.)
 * @returns {Promise<object>} - Réponse JSON
 * @throws {APIError} - En cas d'erreur
 */
export async function fetchAPI(url, options = {}) {
  const defaultOptions = {
    headers: { ...API_CONFIG.headers }
  }

  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers
    }
  }

  // Ajouter le body si nécessaire
  if (finalOptions.body && typeof finalOptions.body === 'object') {
    finalOptions.body = JSON.stringify(finalOptions.body)
  }

  try {
    const response = await fetch(url, finalOptions)
    const data = await response.json()

    if (!response.ok) {
      throw new APIError(
        data.message || `Erreur ${response.status}`,
        response.status,
        data
      )
    }

    return data
  } catch (error) {
    if (error instanceof APIError) {
      throw error
    }

    throw new APIError(
      error.message || 'Erreur de connexion au serveur',
      0,
      { error: error.message }
    )
  }
}

/**
 * GET - Récupérer des données
 */
export function apiGet(url, options = {}) {
  return fetchAPI(url, {
    ...options,
    method: 'GET'
  })
}

/**
 * POST - Créer des données
 */
export function apiPost(url, body, options = {}) {
  return fetchAPI(url, {
    ...options,
    method: 'POST',
    body
  })
}

/**
 * PUT - Modifier des données
 */
export function apiPut(url, body, options = {}) {
  return fetchAPI(url, {
    ...options,
    method: 'PUT',
    body
  })
}

/**
 * DELETE - Supprimer des données
 */
export function apiDelete(url, options = {}) {
  return fetchAPI(url, {
    ...options,
    method: 'DELETE'
  })
}
