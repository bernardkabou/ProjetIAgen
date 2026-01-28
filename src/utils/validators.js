/**
 * Utilitaires de validation pour l'API
 */

/**
 * Valide un ISBN
 * @param {string} isbn
 * @returns {boolean}
 */
export function isValidISBN (isbn) {
  // Simple validation de format (10 ou 13 chiffres)
  const cleanISBN = isbn.replace(/-/g, '')
  return /^\d{10}(\d{3})?$/.test(cleanISBN)
}

/**
 * Valide une date
 * @param {string} dateString
 * @returns {boolean}
 */
export function isValidDate (dateString) {
  const date = new Date(dateString)
  return date instanceof Date && !isNaN(date)
}

/**
 * Valide que une valeur est un nombre positif
 * @param {number} value
 * @returns {boolean}
 */
export function isPositiveNumber (value) {
  return typeof value === 'number' && value > 0 && Number.isInteger(value)
}

/**
 * Valide qu'une chaîne n'est pas vide
 * @param {string} str
 * @returns {boolean}
 */
export function isNonEmptyString (str) {
  return typeof str === 'string' && str.trim().length > 0
}
