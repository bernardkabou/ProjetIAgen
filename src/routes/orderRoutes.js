/**
 * Routes pour la gestion des commandes
 */

import express from 'express'
import * as orderController from '../controllers/orderController.js'

const router = express.Router()

/**
 * POST /api/orders
 * Créer une nouvelle commande
 *
 * Body:
 * {
 *   "items": [
 *     {
 *       "bookId": "507f1f77bcf86cd799439011",
 *       "quantity": 2
 *     },
 *     {
 *       "bookId": "507f1f77bcf86cd799439012",
 *       "quantity": 1
 *     }
 *   ]
 * }
 *
 * Réponse 201:
 * {
 *   "success": true,
 *   "message": "Commande créée avec succès",
 *   "data": { commande avec items peuplés }
 * }
 *
 * Erreur 409 (stock insuffisant):
 * {
 *   "success": false,
 *   "message": "Stock insuffisant. Articles indisponibles: ...",
 *   "code": "STOCK_UNAVAILABLE"
 * }
 */
router.post('/', orderController.createOrder)

/**
 * GET /api/orders/stats
 * Obtenir les statistiques des commandes
 */
router.get('/stats', orderController.getOrderStats)

/**
 * GET /api/orders
 * Lister toutes les commandes
 *
 * Query params:
 * - status: filtrer par statut (pending, confirmed, shipped, delivered, cancelled)
 * - limit: nombre de résultats (défaut: 50, max: 100)
 * - skip: pagination (défaut: 0)
 */
router.get('/', orderController.getAllOrders)

/**
 * GET /api/orders/:id
 * Obtenir les détails d'une commande
 */
router.get('/:id', orderController.getOrderById)

/**
 * PUT /api/orders/:id/confirm
 * Confirmer une commande et décrémenter le stock
 */
router.put('/:id/confirm', orderController.confirmOrder)

/**
 * PUT /api/orders/:id/cancel
 * Annuler une commande
 */
router.put('/:id/cancel', orderController.cancelOrder)

export default router
