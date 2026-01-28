/**
 * Service Order - Logique métier pour la gestion des commandes
 *
 * Responsabilités:
 * - Création et gestion des commandes
 * - Vérification et mise à jour du stock
 * - Validation de la logique métier
 * - Interactions avec les modèles Order et Book
 */

import { Order } from '../models/Order.js'
import { Book } from '../models/Book.js'
import { logger } from '../utils/logger.js'

/**
 * Vérifier la disponibilité du stock pour les articles demandés
 *
 * @param {Array<Object>} items - Tableau des articles [{bookId, quantity}]
 * @returns {Promise<Object>} - {available: boolean, unavailableItems: []}
 * @throws {Error} Si items est vide ou invalide
 *
 * @example
 * const result = await orderService.checkStock([
 *   { bookId: '507f1f77bcf86cd799439011', quantity: 2 },
 *   { bookId: '507f1f77bcf86cd799439012', quantity: 1 }
 * ])
 */
export async function checkStock (items) {
  logger.info(`Vérification du stock pour ${items.length} article(s)`)

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Les articles doivent être un tableau non vide')
  }

  const unavailableItems = []

  for (const item of items) {
    // Validation
    if (!item.bookId || !item.quantity) {
      throw new Error('Chaque article doit avoir bookId et quantity')
    }

    if (item.quantity < 1 || !Number.isInteger(item.quantity)) {
      throw new Error(`Quantité invalide pour ${item.bookId}: doit être un entier >= 1`)
    }

    try {
      // Vérifier le livre existe
      const book = await Book.findById(item.bookId)
      if (!book) {
        unavailableItems.push({
          bookId: item.bookId,
          requested: item.quantity,
          available: 0,
          reason: 'Livre introuvable'
        })
        continue
      }

      // Vérifier le stock
      if (book.stock < item.quantity) {
        unavailableItems.push({
          bookId: item.bookId,
          title: book.title,
          requested: item.quantity,
          available: book.stock,
          reason: 'Stock insuffisant'
        })
        logger.warn(
          `Stock insuffisant pour ${book.title}: ` +
          `${item.quantity} demandé(s), ${book.stock} disponible(s)`
        )
      }
    } catch (error) {
      logger.error(`Erreur lors de la vérification du livre ${item.bookId}: ${error.message}`)
      throw error
    }
  }

  const available = unavailableItems.length === 0

  logger.info(
    `Vérification du stock terminée: ${available ? 'OK' : `${unavailableItems.length} article(s) indisponible(s)`}`
  )

  return {
    available,
    unavailableItems
  }
}

/**
 * Créer une nouvelle commande
 *
 * Procédure:
 * 1. Valide les articles
 * 2. Vérifie la disponibilité du stock
 * 3. Crée la commande avec statut 'pending'
 * 4. NE décrémente PAS le stock (voir updateStockAfterOrder)
 *
 * @param {Array<Object>} items - Tableau des articles [{bookId, quantity}]
 * @returns {Promise<Object>} - Objet commande créé
 * @throws {Error} Si stock insuffisant ou données invalides
 *
 * @example
 * const order = await orderService.createOrder([
 *   { bookId: '507f1f77bcf86cd799439011', quantity: 2 }
 * ])
 */
export async function createOrder (items) {
  logger.info(`Création d'une nouvelle commande avec ${items.length} article(s)`)

  // Vérifier le stock
  const stockCheck = await checkStock(items)

  if (!stockCheck.available) {
    logger.warn('Stock insuffisant pour créer la commande')
    throw new Error(
      `Stock insuffisant. Articles indisponibles: ${
        stockCheck.unavailableItems.map(
          (item) => `${item.title || item.bookId} (${item.available}/${item.requested})`
        ).join(', ')
      }`
    )
  }

  try {
    // Créer la commande
    const order = new Order({
      items,
      date: new Date(),
      status: 'pending'
    })

    await order.save()

    // Peupler les références book pour la réponse
    await order.populate('items.bookId')

    logger.info(`Commande créée avec l'ID: ${order._id}`)

    return order
  } catch (error) {
    logger.error(`Erreur lors de la création de la commande: ${error.message}`)
    throw error
  }
}

/**
 * Mettre à jour le stock après confirmation d'une commande
 *
 * Décrémente le stock pour chaque article de la commande.
 * À appeler après confirmation d'une commande.
 *
 * @param {string} orderId - ID de la commande
 * @returns {Promise<Object>} - {success: boolean, decremented: number}
 * @throws {Error} Si la commande n'existe pas ou si une erreur de stock survient
 *
 * @example
 * const result = await orderService.updateStockAfterOrder(orderId)
 */
export async function updateStockAfterOrder (orderId) {
  logger.info(`Mise à jour du stock pour la commande: ${orderId}`)

  try {
    // Récupérer la commande
    const order = await Order.findById(orderId).populate('items.bookId')

    if (!order) {
      throw new Error(`Commande introuvable: ${orderId}`)
    }

    // Vérifier que la commande n'a pas déjà eu le stock décrementé
    if (order.status !== 'pending' && order.status !== 'confirmed') {
      logger.warn(`Tentative de décrémentation du stock d'une commande avec le statut: ${order.status}`)
      throw new Error(`Ne peut pas décrémenter le stock d'une commande avec le statut ${order.status}`)
    }

    let decremented = 0

    // Décrémenter le stock pour chaque article
    for (const item of order.items) {
      try {
        const book = item.bookId
        await book.decrementStock(item.quantity)
        decremented++
        logger.info(
          `Stock décrémenté pour ${book.title}: -${item.quantity} (stock restant: ${book.stock})`
        )
      } catch (error) {
        logger.error(
          `Erreur lors de la décrémentation du stock pour ${item.bookId}: ${error.message}`
        )
        throw new Error(
          `Erreur lors de la mise à jour du stock: ${error.message}`
        )
      }
    }

    logger.info(`Mise à jour du stock terminée: ${decremented} livre(s) décrémenté(s)`)

    return {
      success: true,
      decremented
    }
  } catch (error) {
    logger.error(`Erreur lors de la mise à jour du stock: ${error.message}`)
    throw error
  }
}

/**
 * Récupérer une commande par ID
 *
 * @param {string} orderId - ID MongoDB de la commande
 * @returns {Promise<Object>} - Objet commande avec livres peuplés
 * @throws {Error} Si la commande n'existe pas
 */
export async function getOrderById (orderId) {
  logger.debug(`Récupération de la commande: ${orderId}`)

  const order = await Order.findById(orderId).populate('items.bookId')

  if (!order) {
    throw new Error(`Commande introuvable: ${orderId}`)
  }

  return order
}

/**
 * Récupérer toutes les commandes avec filtres
 *
 * @param {Object} options - Options de filtrage
 *   - status: filtrer par statut
 *   - limit: nombre de résultats (défaut: 100)
 *   - skip: pagination (défaut: 0)
 *   - sort: champ de tri (défaut: 'date')
 * @returns {Promise<Object>} - {data: [], pagination: {}}
 */
export async function getOrders (options = {}) {
  logger.info(`Récupération des commandes (statut: ${options.status || 'tous'})`)

  const limit = Math.min(options.limit || 100, 1000)
  const skip = options.skip || 0
  const query = {}

  if (options.status) {
    query.status = options.status
  }

  try {
    const orders = await Order.find(query)
      .populate('items.bookId')
      .sort({ [options.sort || 'date']: -1 })
      .limit(limit)
      .skip(skip)

    const total = await Order.countDocuments(query)

    logger.info(`${orders.length} commande(s) trouvée(s) (total: ${total})`)

    return {
      data: orders,
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + orders.length < total
      }
    }
  } catch (error) {
    logger.error(`Erreur lors de la récupération des commandes: ${error.message}`)
    throw error
  }
}

/**
 * Confirmer une commande et mettre à jour le stock
 *
 * Procédure:
 * 1. Passer la commande au statut 'confirmed'
 * 2. Décrémenter le stock
 *
 * @param {string} orderId - ID de la commande
 * @returns {Promise<Object>} - Commande confirmée
 * @throws {Error} Si l'opération échoue
 */
export async function confirmOrder (orderId) {
  logger.info(`Confirmation de la commande: ${orderId}`)

  try {
    // Récupérer la commande
    const order = await getOrderById(orderId)

    if (order.status !== 'pending') {
      throw new Error(`Seules les commandes en attente peuvent être confirmées (statut actuel: ${order.status})`)
    }

    // Mettre à jour le stock
    await updateStockAfterOrder(orderId)

    // Changer le statut
    await order.updateStatus('confirmed')

    logger.info(`Commande confirmée: ${orderId}`)

    return order
  } catch (error) {
    logger.error(`Erreur lors de la confirmation de la commande: ${error.message}`)
    throw error
  }
}

/**
 * Annuler une commande et restaurer le stock si nécessaire
 *
 * @param {string} orderId - ID de la commande
 * @returns {Promise<Object>} - Commande annulée
 */
export async function cancelOrder (orderId) {
  logger.info(`Annulation de la commande: ${orderId}`)

  try {
    const order = await getOrderById(orderId)

    // Restaurer le stock si la commande était confirmée
    if (order.status === 'confirmed' || order.status === 'shipped') {
      logger.info(`Restauration du stock pour la commande ${orderId}`)
      for (const item of order.items) {
        const book = item.bookId
        await book.incrementStock(item.quantity)
      }
    }

    // Changer le statut
    await order.updateStatus('cancelled')

    logger.info(`Commande annulée: ${orderId}`)

    return order
  } catch (error) {
    logger.error(`Erreur lors de l'annulation de la commande: ${error.message}`)
    throw error
  }
}

/**
 * Obtenir les statistiques des commandes
 *
 * @returns {Promise<Object>} - Statistiques
 */
export async function getOrderStats () {
  logger.info('Calcul des statistiques des commandes')

  try {
    const stats = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ])

    const total = await Order.countDocuments()

    return {
      total,
      byStatus: stats.reduce((acc, stat) => {
        acc[stat._id] = stat.count
        return acc
      }, {})
    }
  } catch (error) {
    logger.error(`Erreur lors du calcul des statistiques: ${error.message}`)
    throw error
  }
}
