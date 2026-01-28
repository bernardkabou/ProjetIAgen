/**
 * Service Book - Logique métier pour la gestion des livres
 *
 * Responsabilités:
 * - Gestion des livres (création, recherche, mise à jour)
 * - Validation de la logique métier
 * - Interactions avec le modèle Book
 */

import { Book } from '../models/Book.js'
import { logger } from '../utils/logger.js'

/**
 * Ajouter des livres en batch (import massif)
 *
 * @param {Array<Object>} booksData - Tableau d'objets livre
 *   Chaque objet doit contenir: {title, author, isbn, year, stock}
 * @returns {Promise<Object>} - {success: number, failed: number, errors: Array}
 * @throws {Error} Si booksData n'est pas un tableau ou est vide
 *
 * @example
 * const result = await bookService.addBooksBatch([
 *   { title: 'Le Seigneur des Anneaux', author: 'J.R.R. Tolkien', isbn: '9780544003415', year: 1954, stock: 5 },
 *   { title: '1984', author: 'George Orwell', isbn: '9780451524935', year: 1949, stock: 3 }
 * ])
 */
export async function addBooksBatch (booksData) {
  logger.info(`Ajout en batch de ${booksData.length} livres`)

  if (!Array.isArray(booksData) || booksData.length === 0) {
    throw new Error('Les données doivent être un tableau non vide')
  }

  const results = {
    success: 0,
    failed: 0,
    errors: []
  }

  for (let i = 0; i < booksData.length; i++) {
    try {
      const bookData = booksData[i]

      // Validation basique
      if (!bookData.title || !bookData.author || !bookData.isbn || !bookData.year) {
        throw new Error('Champs requis manquants: title, author, isbn, year')
      }

      // Vérifier si le livre existe déjà par ISBN
      const existingBook = await Book.findOne({ isbn: bookData.isbn })
      if (existingBook) {
        throw new Error(`ISBN ${bookData.isbn} existe déjà`)
      }

      // Créer le livre
      const book = new Book({
        title: bookData.title,
        author: bookData.author,
        isbn: bookData.isbn,
        year: bookData.year,
        stock: bookData.stock || 0
      })

      await book.save()
      results.success++
      logger.info(`Livre ajouté: ${bookData.title}`)
    } catch (error) {
      results.failed++
      results.errors.push({
        index: i,
        isbn: booksData[i]?.isbn || 'N/A',
        message: error.message
      })
      logger.warn(`Erreur lors de l'ajout du livre à l'index ${i}: ${error.message}`)
    }
  }

  logger.info(`Batch terminé: ${results.success} réussis, ${results.failed} échoués`)
  return results
}

/**
 * Récupérer tous les livres en stock
 *
 * @param {Object} options - Options de pagination et tri
 *   - limit: nombre de résultats (défaut: 100)
 *   - skip: nombre de résultats à ignorer (défaut: 0)
 *   - sort: champ de tri (défaut: 'title')
 * @returns {Promise<Array>} - Tableau de livres
 *
 * @example
 * const books = await bookService.getAllBooksInStock({ limit: 10, skip: 0 })
 */
export async function getAllBooksInStock (options = {}) {
  const limit = Math.min(options.limit || 100, 1000)
  const skip = options.skip || 0
  const sortField = options.sort || 'title'
  const sortOrder = options.order === 'desc' ? -1 : 1

  logger.info(`Récupération des livres en stock (limit: ${limit}, skip: ${skip})`)

  try {
    const books = await Book.find({ stock: { $gt: 0 } })
      .limit(limit)
      .skip(skip)
      .sort({ [sortField]: sortOrder })

    const total = await Book.countDocuments({ stock: { $gt: 0 } })

    logger.info(`${books.length} livres en stock trouvés (total: ${total})`)

    return {
      data: books,
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + books.length < total
      }
    }
  } catch (error) {
    logger.error(`Erreur lors de la récupération des livres: ${error.message}`)
    throw error
  }
}

/**
 * Rechercher des livres avec critères multiples
 *
 * @param {Object} criteria - Critères de recherche
 *   - search: texte de recherche (dans title et author)
 *   - author: auteur exact
 *   - isbn: ISBN exact
 *   - yearMin: année minimum
 *   - yearMax: année maximum
 *   - minStock: stock minimum requis (défaut: 0)
 *   - limit: nombre de résultats (défaut: 100)
 *   - skip: pagination (défaut: 0)
 * @returns {Promise<Object>} - {data: [], pagination: {}}
 *
 * @example
 * const results = await bookService.searchBooks({
 *   search: 'Tolkien',
 *   minStock: 1,
 *   limit: 10
 * })
 */
export async function searchBooks (criteria = {}) {
  logger.debug(`Recherche de livres avec critères: ${JSON.stringify(criteria)}`)

  const limit = Math.min(criteria.limit || 100, 1000)
  const skip = criteria.skip || 0
  const minStock = criteria.minStock || 0

  const query = {}

  // Recherche textuelle
  if (criteria.search && criteria.search.trim()) {
    query.$text = { $search: criteria.search }
  }

  // Auteur exact
  if (criteria.author && criteria.author.trim()) {
    query.author = new RegExp(criteria.author, 'i')
  }

  // ISBN exact
  if (criteria.isbn && criteria.isbn.trim()) {
    query.isbn = criteria.isbn.replace(/-/g, '')
  }

  // Plage d'années
  if (criteria.yearMin || criteria.yearMax) {
    query.year = {}
    if (criteria.yearMin) {
      query.year.$gte = parseInt(criteria.yearMin)
    }
    if (criteria.yearMax) {
      query.year.$lte = parseInt(criteria.yearMax)
    }
  }

  // Stock minimum
  if (minStock > 0) {
    query.stock = { $gte: minStock }
  }

  try {
    let dbQuery = Book.find(query)

    // Tri par pertinence si recherche textuelle
    if (criteria.search && criteria.search.trim()) {
      dbQuery = dbQuery.select({ score: { $meta: 'textScore' } })
      dbQuery = dbQuery.sort({ score: { $meta: 'textScore' } })
    } else {
      dbQuery = dbQuery.sort({ [criteria.sort || 'title']: 1 })
    }

    // Pagination
    dbQuery = dbQuery.limit(limit).skip(skip)

    const books = await dbQuery.exec()
    const total = await Book.countDocuments(query)

    logger.info(`Recherche terminée: ${books.length} livres trouvés (total: ${total})`)

    return {
      data: books,
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + books.length < total
      }
    }
  } catch (error) {
    logger.error(`Erreur lors de la recherche: ${error.message}`)
    throw error
  }
}

/**
 * Récupérer les détails d'un livre par ID
 *
 * @param {string} bookId - ID MongoDB du livre
 * @returns {Promise<Object>} - Objet livre
 * @throws {Error} Si le livre n'existe pas
 */
export async function getBookById (bookId) {
  logger.debug(`Récupération du livre: ${bookId}`)

  const book = await Book.findById(bookId)
  if (!book) {
    throw new Error(`Livre introuvable avec l'ID: ${bookId}`)
  }

  return book
}

/**
 * Obtenir un livre par ISBN
 *
 * @param {string} isbn - ISBN du livre
 * @returns {Promise<Object>} - Objet livre
 * @throws {Error} Si le livre n'existe pas
 */
export async function getBookByISBN (isbn) {
  logger.debug(`Récupération du livre par ISBN: ${isbn}`)

  const book = await Book.findOne({ isbn })
  if (!book) {
    throw new Error(`Livre introuvable avec l'ISBN: ${isbn}`)
  }

  return book
}

/**
 * Obtenir les statistiques des livres
 *
 * @returns {Promise<Object>} - Statistiques
 */
export async function getBookStats () {
  logger.info('Calcul des statistiques des livres')

  try {
    const stats = await Book.aggregate([
      {
        $group: {
          _id: null,
          totalBooks: { $sum: 1 },
          totalStock: { $sum: '$stock' },
          avgStock: { $avg: '$stock' },
          minStock: { $min: '$stock' },
          maxStock: { $max: '$stock' },
          booksOutOfStock: {
            $sum: { $cond: [{ $eq: ['$stock', 0] }, 1, 0] }
          }
        }
      }
    ])

    return stats[0] || {}
  } catch (error) {
    logger.error(`Erreur lors du calcul des statistiques: ${error.message}`)
    throw error
  }
}
