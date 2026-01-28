/**
 * Réponses standardisées pour l'API
 */

/**
 * Réponse de succès
 * @param {object} data
 * @param {string} message
 * @returns {object}
 */
export function successResponse (data, message = 'Succès') {
  return {
    success: true,
    message,
    data
  }
}

/**
 * Réponse d'erreur
 * @param {string} message
 * @param {string} code
 * @param {object} details
 * @returns {object}
 */
export function errorResponse (message, code = 'ERROR', details = null) {
  return {
    success: false,
    message,
    code,
    ...(details && { details })
  }
}

/**
 * Middleware de gestion des erreurs
 * @param {Error} error
 * @param {object} req
 * @param {object} res
 * @param {function} next
 */
export function errorHandler (error, req, res, next) {
  const status = error.status || 500
  const message = error.message || 'Erreur serveur interne'
  const code = error.code || 'INTERNAL_ERROR'

  res.status(status).json(errorResponse(message, code))
}
