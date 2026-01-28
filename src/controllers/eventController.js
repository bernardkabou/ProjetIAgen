/**
 * Controller Event - Gestion HTTP pour les événements
 *
 * Responsabilités:
 * - Validation des données de la requête
 * - Appel aux services métier
 * - Formatage des réponses HTTP
 */

import { successResponse, errorResponse } from '../utils/responses.js'
import * as eventService from '../services/eventService.js'
import { logger } from '../utils/logger.js'

/**
 * POST /events
 * Créer un nouvel événement
 *
 * Body: { name, date, description (optionnel) }
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function createEvent (req, res, next) {
  try {
    const { name, date, description } = req.body

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json(
        errorResponse('Le nom de l\'événement est requis', 'INVALID_REQUEST')
      )
    }

    if (!date) {
      return res.status(400).json(
        errorResponse('La date de l\'événement est requise', 'INVALID_REQUEST')
      )
    }

    // Appeler le service
    const event = await eventService.createEvent({
      name,
      date,
      description
    })

    res.status(201).json(
      successResponse(event, 'Événement créé avec succès')
    )
  } catch (error) {
    if (error.message.includes('futur')) {
      return res.status(400).json(
        errorResponse(error.message, 'INVALID_DATE')
      )
    }
    if (error.message.includes('format')) {
      return res.status(400).json(
        errorResponse(error.message, 'INVALID_DATE_FORMAT')
      )
    }
    logger.error(`Erreur dans createEvent: ${error.message}`)
    next(error)
  }
}

/**
 * POST /events/:id/close
 * Fermer un événement
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function closeEvent (req, res, next) {
  try {
    const { id } = req.params

    // Appeler le service
    const event = await eventService.closeEvent(id)

    res.status(200).json(
      successResponse(event, 'Événement fermé avec succès')
    )
  } catch (error) {
    if (error.message.includes('introuvable')) {
      return res.status(404).json(
        errorResponse(error.message, 'NOT_FOUND')
      )
    }
    if (error.message.includes('déjà')) {
      return res.status(409).json(
        errorResponse(error.message, 'ALREADY_CLOSED')
      )
    }
    logger.error(`Erreur dans closeEvent: ${error.message}`)
    next(error)
  }
}

/**
 * GET /events
 * Lister tous les événements
 *
 * Query params:
 * - status: filtrer par statut (open, closed)
 * - limit: nombre de résultats (défaut: 50, max: 100)
 * - skip: pagination (défaut: 0)
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function getAllEvents (req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100)
    const skip = Math.max(parseInt(req.query.skip) || 0, 0)
    const status = req.query.status

    // Appeler le service
    const result = await eventService.getAllEvents({
      status,
      limit,
      skip
    })

    res.status(200).json(
      successResponse(result, `${result.data.length} événement(s) trouvé(s)`)
    )
  } catch (error) {
    logger.error(`Erreur dans getAllEvents: ${error.message}`)
    next(error)
  }
}

/**
 * GET /events/open
 * Lister les événements ouverts
 *
 * Query params:
 * - limit: nombre de résultats (défaut: 50, max: 100)
 * - skip: pagination (défaut: 0)
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function getOpenEvents (req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100)
    const skip = Math.max(parseInt(req.query.skip) || 0, 0)

    // Appeler le service
    const result = await eventService.getOpenEvents({
      limit,
      skip
    })

    res.status(200).json(
      successResponse(result, `${result.data.length} événement(s) ouvert(s)`)
    )
  } catch (error) {
    logger.error(`Erreur dans getOpenEvents: ${error.message}`)
    next(error)
  }
}

/**
 * GET /events/:id
 * Obtenir les détails d'un événement
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function getEventById (req, res, next) {
  try {
    const { id } = req.params

    // Appeler le service
    const event = await eventService.getEventById(id)

    res.status(200).json(
      successResponse(event, 'Événement trouvé')
    )
  } catch (error) {
    if (error.message.includes('introuvable')) {
      return res.status(404).json(
        errorResponse(error.message, 'NOT_FOUND')
      )
    }
    logger.error(`Erreur dans getEventById: ${error.message}`)
    next(error)
  }
}

/**
 * PUT /events/:id
 * Modifier un événement
 *
 * Body: { name, date, description }
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function updateEvent (req, res, next) {
  try {
    const { id } = req.params
    const { name, date, description } = req.body

    // Appeler le service
    const event = await eventService.updateEvent(id, {
      name,
      date,
      description
    })

    res.status(200).json(
      successResponse(event, 'Événement modifié avec succès')
    )
  } catch (error) {
    if (error.message.includes('introuvable')) {
      return res.status(404).json(
        errorResponse(error.message, 'NOT_FOUND')
      )
    }
    if (error.message.includes('ouverts')) {
      return res.status(409).json(
        errorResponse(error.message, 'EVENT_CLOSED')
      )
    }
    if (error.message.includes('futur')) {
      return res.status(400).json(
        errorResponse(error.message, 'INVALID_DATE')
      )
    }
    logger.error(`Erreur dans updateEvent: ${error.message}`)
    next(error)
  }
}

/**
 * DELETE /events/:id
 * Supprimer un événement
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function deleteEvent (req, res, next) {
  try {
    const { id } = req.params

    // Appeler le service
    const result = await eventService.deleteEvent(id)

    res.status(200).json(
      successResponse(result, 'Événement supprimé avec succès')
    )
  } catch (error) {
    if (error.message.includes('introuvable')) {
      return res.status(404).json(
        errorResponse(error.message, 'NOT_FOUND')
      )
    }
    logger.error(`Erreur dans deleteEvent: ${error.message}`)
    next(error)
  }
}

/**
 * GET /events/stats
 * Obtenir les statistiques des événements
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function getEventStats (req, res, next) {
  try {
    // Appeler le service
    const stats = await eventService.getEventStats()

    res.status(200).json(
      successResponse(stats, 'Statistiques des événements')
    )
  } catch (error) {
    logger.error(`Erreur dans getEventStats: ${error.message}`)
    next(error)
  }
}
