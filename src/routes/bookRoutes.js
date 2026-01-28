/**
 * Routes pour la gestion des livres
 */

import express from 'express'
import * as bookController from '../controllers/bookController.js'

const router = express.Router()

/**
 * POST /api/books/batch
 * Ajouter des livres en batch (import massif)
 *
 * Body:
 * {
 *   "books": [
 *     {
 *       "title": "Le Seigneur des Anneaux",
 *       "author": "J.R.R. Tolkien",
 *       "isbn": "9780544003415",
 *       "year": 1954,
 *       "stock": 5
 *     },
 *     ...
 *   ]
 * }
 */
router.post('/batch', bookController.addBooksBatch)

/**
 * GET /api/books/search
 * Rechercher des livres avec critères multiples
 *
 * Query params:
 * - search: texte de recherche
 * - author: auteur
 * - isbn: ISBN
 * - yearMin: année minimum
 * - yearMax: année maximum
 * - minStock: stock minimum
 * - limit: nombre de résultats
 * - skip: pagination
 */
router.get('/search', bookController.searchBooks)

/**
 * GET /api/books/stats
 * Obtenir les statistiques des livres
 */
router.get('/stats', bookController.getBookStats)

/**
 * GET /api/books
 * Lister tous les livres en stock
 *
 * Query params:
 * - limit: nombre de résultats (défaut: 50)
 * - skip: pagination (défaut: 0)
 * - sort: champ de tri (défaut: 'title')
 * - order: 'asc' ou 'desc' (défaut: 'asc')
 */
router.get('/', bookController.getAllBooks)

/**
 * GET /api/books/:id
 * Obtenir les détails d'un livre
 */
router.get('/:id', bookController.getBookById)

export default router
