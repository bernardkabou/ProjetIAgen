/**
 * Controller Book - Gestion HTTP pour les livres
 *
 * Responsabilités:
 * - Validation des données de la requête
 * - Appel aux services métier
 * - Formatage des réponses HTTP
 */

import { successResponse, errorResponse } from '../utils/responses.js'
import * as bookService from '../services/bookService.js'
import { logger } from '../utils/logger.js'

/**
 * POST /books/batch
 * Ajouter des livres en batch (import massif)
 *
 * Body: { books: [{title, author, isbn, year, stock}, ...] }
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function addBooksBatch (req, res, next) {
  try {
    const { books } = req.body

    // Validation
    if (!Array.isArray(books)) {
      return res.status(400).json(
        errorResponse('Le champ "books" doit être un tableau', 'INVALID_REQUEST')
      )
    }

    if (books.length === 0) {
      return res.status(400).json(
        errorResponse('Le tableau de livres ne peut pas être vide', 'INVALID_REQUEST')
      )
    }

    // Appeler le service
    const result = await bookService.addBooksBatch(books)

    res.status(201).json(
      successResponse(result, `${result.success} livre(s) ajouté(s)`)
    )
  } catch (error) {
    logger.error(`Erreur dans addBooksBatch: ${error.message}`)
    next(error)
  }
}

/**
 * GET /books
 * Lister tous les livres en stock
 *
 * Query params:
 * - limit: nombre de résultats (défaut: 50, max: 100)
 * - skip: pagination (défaut: 0)
 * - sort: champ de tri (défaut: 'title')
 * - order: 'asc' ou 'desc' (défaut: 'asc')
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function getAllBooks (req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100)
    const skip = Math.max(parseInt(req.query.skip) || 0, 0)
    const sort = req.query.sort || 'title'
    const order = req.query.order === 'desc' ? 'desc' : 'asc'

    // Appeler le service
    const result = await bookService.getAllBooksInStock({
      limit,
      skip,
      sort,
      order
    })

    res.status(200).json(
      successResponse(result, `${result.data.length} livre(s) trouvé(s)`)
    )
  } catch (error) {
    logger.error(`Erreur dans getAllBooks: ${error.message}`)
    next(error)
  }
}

/**
 * GET /books/search
 * Rechercher des livres avec critères multiples
 *
 * Query params:
 * - search: texte de recherche (title, author)
 * - author: auteur exact
 * - isbn: ISBN exact
 * - yearMin: année minimum
 * - yearMax: année maximum
 * - minStock: stock minimum requis (défaut: 0)
 * - limit: nombre de résultats (défaut: 50, max: 100)
 * - skip: pagination (défaut: 0)
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function searchBooks (req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100)
    const skip = Math.max(parseInt(req.query.skip) || 0, 0)

    const criteria = {
      search: req.query.search,
      author: req.query.author,
      isbn: req.query.isbn,
      yearMin: req.query.yearMin,
      yearMax: req.query.yearMax,
      minStock: parseInt(req.query.minStock) || 0,
      limit,
      skip
    }

    // Appeler le service
    const result = await bookService.searchBooks(criteria)

    res.status(200).json(
      successResponse(result, `${result.data.length} livre(s) trouvé(s)`)
    )
  } catch (error) {
    logger.error(`Erreur dans searchBooks: ${error.message}`)
    next(error)
  }
}

/**
 * GET /books/:id
 * Obtenir les détails d'un livre
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function getBookById (req, res, next) {
  try {
    const { id } = req.params

    // Appeler le service
    const book = await bookService.getBookById(id)

    res.status(200).json(
      successResponse(book, 'Livre trouvé')
    )
  } catch (error) {
    if (error.message.includes('introuvable')) {
      return res.status(404).json(
        errorResponse(error.message, 'NOT_FOUND')
      )
    }
    logger.error(`Erreur dans getBookById: ${error.message}`)
    next(error)
  }
}

/**
 * GET /books/stats
 * Obtenir les statistiques des livres
 *
 * @param {Object} req - Requête Express
 * @param {Object} res - Réponse Express
 */
export async function getBookStats (req, res, next) {
  try {
    // Appeler le service
    const stats = await bookService.getBookStats()

    res.status(200).json(
      successResponse(stats, 'Statistiques des livres')
    )
  } catch (error) {
    logger.error(`Erreur dans getBookStats: ${error.message}`)
    next(error)
  }
}
