/**
 * Routes pour la gestion des événements
 */

import express from 'express'
import * as eventController from '../controllers/eventController.js'

const router = express.Router()

/**
 * POST /api/events
 * Créer un nouvel événement
 *
 * Body:
 * {
 *   "name": "Rencontre auteur - Tolkien",
 *   "date": "2026-03-15T14:00:00Z",
 *   "description": "Rencontre avec un spécialiste de Tolkien" (optionnel)
 * }
 *
 * Réponse 201:
 * {
 *   "success": true,
 *   "message": "Événement créé avec succès",
 *   "data": { événement }
 * }
 *
 * Erreur 400 (date dans le passé):
 * {
 *   "success": false,
 *   "message": "La date de l'événement doit être dans le futur",
 *   "code": "INVALID_DATE"
 * }
 */
router.post('/', eventController.createEvent)

/**
 * GET /api/events/stats
 * Obtenir les statistiques des événements
 */
router.get('/stats', eventController.getEventStats)

/**
 * GET /api/events/open
 * Lister les événements ouverts
 *
 * Query params:
 * - limit: nombre de résultats (défaut: 50, max: 100)
 * - skip: pagination (défaut: 0)
 */
router.get('/open', eventController.getOpenEvents)

/**
 * GET /api/events
 * Lister tous les événements
 *
 * Query params:
 * - status: filtrer par statut (open, closed)
 * - limit: nombre de résultats (défaut: 50, max: 100)
 * - skip: pagination (défaut: 0)
 */
router.get('/', eventController.getAllEvents)

/**
 * GET /api/events/:id
 * Obtenir les détails d'un événement
 */
router.get('/:id', eventController.getEventById)

/**
 * PUT /api/events/:id
 * Modifier un événement (seulement s'il est ouvert)
 *
 * Body: { name, date, description }
 */
router.put('/:id', eventController.updateEvent)

/**
 * POST /api/events/:id/close
 * Fermer un événement
 *
 * Réponse 200:
 * {
 *   "success": true,
 *   "message": "Événement fermé avec succès",
 *   "data": { événement avec statut 'closed' }
 * }
 *
 * Erreur 404 (événement introuvable):
 * {
 *   "success": false,
 *   "message": "Événement introuvable: ...",
 *   "code": "NOT_FOUND"
 * }
 *
 * Erreur 409 (déjà fermé):
 * {
 *   "success": false,
 *   "message": "L'événement est déjà fermé",
 *   "code": "ALREADY_CLOSED"
 * }
 */
router.post('/:id/close', eventController.closeEvent)

/**
 * DELETE /api/events/:id
 * Supprimer un événement
 */
router.delete('/:id', eventController.deleteEvent)

export default router
