/**
 * Controller Order - Gestion HTTP pour les commandes
 *
 * Responsabilités:
 * - Validation des données de la requête
 * - Appel aux services métier
 * - Formatage des réponses HTTP
 */

import { successResponse, errorResponse } from '../utils/responses.js'
import * as orderService from '../services/orderService.js'
import { logger } from '../utils/logger.js'

/**
 * POST /orders
 * Créer une nouvelle commande
 *
 * Body: { items: [{bookId, quantity}, ...] }
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function createOrder (req, res, next) {
  try {
    const { items } = req.body

    // Validation
    if (!Array.isArray(items)) {
      return res.status(400).json(
        errorResponse('Le champ "items" doit être un tableau', 'INVALID_REQUEST')
      )
    }

    if (items.length === 0) {
      return res.status(400).json(
        errorResponse('La commande doit contenir au moins un article', 'INVALID_REQUEST')
      )
    }

    // Valider chaque article
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (!item.bookId || item.quantity === undefined) {
        return res.status(400).json(
          errorResponse(
            `Article ${i}: bookId et quantity requis`,
            'INVALID_REQUEST'
          )
        )
      }
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        return res.status(400).json(
          errorResponse(
            `Article ${i}: quantity doit être un entier >= 1`,
            'INVALID_REQUEST'
          )
        )
      }
    }

    // Appeler le service
    const order = await orderService.createOrder(items)

    res.status(201).json(
      successResponse(order, 'Commande créée avec succès')
    )
  } catch (error) {
    if (error.message.includes('Stock insuffisant')) {
      return res.status(409).json(
        errorResponse(error.message, 'STOCK_UNAVAILABLE')
      )
    }
    logger.error(`Erreur dans createOrder: ${error.message}`)
    next(error)
  }
}

/**
 * GET /orders/:id
 * Obtenir les détails d'une commande
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function getOrderById (req, res, next) {
  try {
    const { id } = req.params

    // Appeler le service
    const order = await orderService.getOrderById(id)

    res.status(200).json(
      successResponse(order, 'Commande trouvée')
    )
  } catch (error) {
    if (error.message.includes('introuvable')) {
      return res.status(404).json(
        errorResponse(error.message, 'NOT_FOUND')
      )
    }
    logger.error(`Erreur dans getOrderById: ${error.message}`)
    next(error)
  }
}

/**
 * GET /orders
 * Lister toutes les commandes
 *
 * Query params:
 * - status: filtrer par statut (pending, confirmed, shipped, delivered, cancelled)
 * - limit: nombre de résultats (défaut: 50, max: 100)
 * - skip: pagination (défaut: 0)
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function getAllOrders (req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100)
    const skip = Math.max(parseInt(req.query.skip) || 0, 0)
    const status = req.query.status

    // Appeler le service
    const result = await orderService.getOrders({
      status,
      limit,
      skip
    })

    res.status(200).json(
      successResponse(result, `${result.data.length} commande(s) trouvée(s)`)
    )
  } catch (error) {
    logger.error(`Erreur dans getAllOrders: ${error.message}`)
    next(error)
  }
}

/**
 * PUT /orders/:id/confirm
 * Confirmer une commande et décrémenter le stock
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function confirmOrder (req, res, next) {
  try {
    const { id } = req.params

    // Appeler le service
    const order = await orderService.confirmOrder(id)

    res.status(200).json(
      successResponse(order, 'Commande confirmée et stock décrémenté')
    )
  } catch (error) {
    if (error.message.includes('introuvable')) {
      return res.status(404).json(
        errorResponse(error.message, 'NOT_FOUND')
      )
    }
    if (error.message.includes('attente')) {
      return res.status(409).json(
        errorResponse(error.message, 'INVALID_STATUS')
      )
    }
    logger.error(`Erreur dans confirmOrder: ${error.message}`)
    next(error)
  }
}

/**
 * PUT /orders/:id/cancel
 * Annuler une commande
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function cancelOrder (req, res, next) {
  try {
    const { id } = req.params

    // Appeler le service
    const order = await orderService.cancelOrder(id)

    res.status(200).json(
      successResponse(order, 'Commande annulée')
    )
  } catch (error) {
    if (error.message.includes('introuvable')) {
      return res.status(404).json(
        errorResponse(error.message, 'NOT_FOUND')
      )
    }
    logger.error(`Erreur dans cancelOrder: ${error.message}`)
    next(error)
  }
}

/**
 * GET /orders/stats
 * Obtenir les statistiques des commandes
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function getOrderStats (req, res, next) {
  try {
    // Appeler le service
    const stats = await orderService.getOrderStats()

    res.status(200).json(
      successResponse(stats, 'Statistiques des commandes')
    )
  } catch (error) {
    logger.error(`Erreur dans getOrderStats: ${error.message}`)
    next(error)
  }
}
