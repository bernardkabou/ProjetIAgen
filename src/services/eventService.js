/**
 * Service Event - Logique métier pour la gestion des événements
 *
 * Responsabilités:
 * - Création et gestion des événements
 * - Ouverture et fermeture des événements
 * - Validation de la logique métier
 * - Interactions avec le modèle Event
 */

import { Event } from '../models/Event.js'
import { logger } from '../utils/logger.js'

/**
 * Créer un nouvel événement
 *
 * @param {Object} eventData - Données de l'événement
 *   - name: Nom de l'événement (requis)
 *   - date: Date de l'événement (requis, doit être dans le futur)
 *   - description: Description (optionnel)
 * @returns {Promise<Object>} - Objet événement créé
 * @throws {Error} Si les données sont invalides ou la date est dans le passé
 *
 * @example
 * const event = await eventService.createEvent({
 *   name: 'Rencontre auteur - Tolkien',
 *   date: '2026-03-15T14:00:00Z',
 *   description: 'Rencontre avec un spécialiste de Tolkien'
 * })
 */
export async function createEvent (eventData) {
  logger.info(`Création d'un nouvel événement: ${eventData.name}`)

  // Validation des données requises
  if (!eventData.name || !eventData.name.trim()) {
    throw new Error('Le nom de l\'événement est requis et ne peut pas être vide')
  }

  if (!eventData.date) {
    throw new Error('La date de l\'événement est requise')
  }

  // Validation de la date
  const eventDate = new Date(eventData.date)
  if (isNaN(eventDate.getTime())) {
    throw new Error('La date doit être au format ISO 8601 valide')
  }

  const now = new Date()
  if (eventDate <= now) {
    throw new Error('La date de l\'événement doit être dans le futur')
  }

  try {
    // Créer l'événement
    const event = new Event({
      name: eventData.name.trim(),
      date: eventDate,
      description: eventData.description ? eventData.description.trim() : '',
      status: 'open'
    })

    await event.save()

    logger.info(`Événement créé avec l'ID: ${event._id}`)

    return event
  } catch (error) {
    logger.error(`Erreur lors de la création de l'événement: ${error.message}`)
    throw error
  }
}

/**
 * Fermer un événement
 *
 * Passe le statut de l'événement de 'open' à 'closed'.
 *
 * @param {string} eventId - ID MongoDB de l'événement
 * @returns {Promise<Object>} - Objet événement fermé
 * @throws {Error} Si l'événement n'existe pas ou est déjà fermé
 *
 * @example
 * const closedEvent = await eventService.closeEvent(eventId)
 */
export async function closeEvent (eventId) {
  logger.info(`Fermeture de l'événement: ${eventId}`)

  try {
    // Récupérer l'événement
    const event = await Event.findById(eventId)

    if (!event) {
      throw new Error(`Événement introuvable: ${eventId}`)
    }

    // Vérifier que l'événement est ouvert
    if (event.status !== 'open') {
      throw new Error(`L'événement est déjà fermé`)
    }

    // Fermer l'événement
    await event.closeEvent()

    logger.info(`Événement fermé: ${eventId}`)

    return event
  } catch (error) {
    logger.error(`Erreur lors de la fermeture de l'événement: ${error.message}`)
    throw error
  }
}

/**
 * Récupérer un événement par ID
 *
 * @param {string} eventId - ID MongoDB de l'événement
 * @returns {Promise<Object>} - Objet événement
 * @throws {Error} Si l'événement n'existe pas
 */
export async function getEventById (eventId) {
  logger.debug(`Récupération de l'événement: ${eventId}`)

  const event = await Event.findById(eventId)

  if (!event) {
    throw new Error(`Événement introuvable: ${eventId}`)
  }

  return event
}

/**
 * Récupérer tous les événements ouverts
 *
 * @param {Object} options - Options de pagination et tri
 *   - limit: nombre de résultats (défaut: 100)
 *   - skip: pagination (défaut: 0)
 *   - sortByDate: tri (défaut: 'asc')
 * @returns {Promise<Object>} - {data: [], pagination: {}}
 */
export async function getOpenEvents (options = {}) {
  logger.info('Récupération des événements ouverts')

  const limit = Math.min(options.limit || 100, 1000)
  const skip = options.skip || 0
  const sortOrder = options.sortByDate === 'desc' ? -1 : 1

  try {
    const events = await Event.findOpenEvents()
      .limit(limit)
      .skip(skip)
      .sort({ date: sortOrder })

    const total = await Event.countDocuments({ status: 'open' })

    logger.info(`${events.length} événement(s) ouvert(s) trouvé(s) (total: ${total})`)

    return {
      data: events,
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + events.length < total
      }
    }
  } catch (error) {
    logger.error(`Erreur lors de la récupération des événements ouverts: ${error.message}`)
    throw error
  }
}

/**
 * Récupérer tous les événements fermés
 *
 * @param {Object} options - Options de pagination et tri
 *   - limit: nombre de résultats (défaut: 100)
 *   - skip: pagination (défaut: 0)
 * @returns {Promise<Object>} - {data: [], pagination: {}}
 */
export async function getClosedEvents (options = {}) {
  logger.info('Récupération des événements fermés')

  const limit = Math.min(options.limit || 100, 1000)
  const skip = options.skip || 0

  try {
    const events = await Event.findClosedEvents()
      .limit(limit)
      .skip(skip)

    const total = await Event.countDocuments({ status: 'closed' })

    logger.info(`${events.length} événement(s) fermé(s) trouvé(s) (total: ${total})`)

    return {
      data: events,
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + events.length < total
      }
    }
  } catch (error) {
    logger.error(`Erreur lors de la récupération des événements fermés: ${error.message}`)
    throw error
  }
}

/**
 * Récupérer tous les événements avec filtres
 *
 * @param {Object} options - Options de filtrage
 *   - status: 'open' ou 'closed' (défaut: tous)
 *   - limit: nombre de résultats (défaut: 100)
 *   - skip: pagination (défaut: 0)
 * @returns {Promise<Object>} - {data: [], pagination: {}}
 */
export async function getAllEvents (options = {}) {
  logger.info(`Récupération des événements (statut: ${options.status || 'tous'})`)

  const limit = Math.min(options.limit || 100, 1000)
  const skip = options.skip || 0
  const query = {}

  if (options.status && ['open', 'closed'].includes(options.status)) {
    query.status = options.status
  }

  try {
    const events = await Event.find(query)
      .sort({ date: 1 })
      .limit(limit)
      .skip(skip)

    const total = await Event.countDocuments(query)

    logger.info(`${events.length} événement(s) trouvé(s) (total: ${total})`)

    return {
      data: events,
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + events.length < total
      }
    }
  } catch (error) {
    logger.error(`Erreur lors de la récupération des événements: ${error.message}`)
    throw error
  }
}

/**
 * Rechercher des événements par texte
 *
 * @param {string} searchText - Texte de recherche (dans name et description)
 * @param {Object} options - Options de pagination
 *   - limit: nombre de résultats (défaut: 100)
 *   - skip: pagination (défaut: 0)
 * @returns {Promise<Object>} - {data: [], pagination: {}}
 */
export async function searchEvents (searchText, options = {}) {
  logger.info(`Recherche d'événements: ${searchText}`)

  const limit = Math.min(options.limit || 100, 1000)
  const skip = options.skip || 0

  if (!searchText || !searchText.trim()) {
    throw new Error('Le texte de recherche ne peut pas être vide')
  }

  try {
    const events = await Event.find(
      { $text: { $search: searchText } },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .limit(limit)
      .skip(skip)

    const total = await Event.countDocuments({ $text: { $search: searchText } })

    logger.info(`${events.length} événement(s) trouvé(s) (total: ${total})`)

    return {
      data: events,
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + events.length < total
      }
    }
  } catch (error) {
    logger.error(`Erreur lors de la recherche d'événements: ${error.message}`)
    throw error
  }
}

/**
 * Modifier un événement
 *
 * Permet de modifier name, date et description.
 * Ne peut modifier que les événements ouverts.
 *
 * @param {string} eventId - ID de l'événement
 * @param {Object} updateData - Données à modifier {name, date, description}
 * @returns {Promise<Object>} - Événement modifié
 * @throws {Error} Si l'événement est fermé ou les données invalides
 */
export async function updateEvent (eventId, updateData) {
  logger.info(`Modification de l'événement: ${eventId}`)

  try {
    const event = await getEventById(eventId)

    // Vérifier que l'événement est ouvert
    if (!event.isOpen()) {
      throw new Error('Seuls les événements ouverts peuvent être modifiés')
    }

    // Mettre à jour les champs
    if (updateData.name !== undefined) {
      if (!updateData.name.trim()) {
        throw new Error('Le nom ne peut pas être vide')
      }
      event.name = updateData.name.trim()
    }

    if (updateData.date !== undefined) {
      const newDate = new Date(updateData.date)
      if (isNaN(newDate.getTime())) {
        throw new Error('La date doit être au format ISO 8601 valide')
      }
      if (newDate <= new Date()) {
        throw new Error('La date doit être dans le futur')
      }
      event.date = newDate
    }

    if (updateData.description !== undefined) {
      event.description = updateData.description.trim()
    }

    await event.save()

    logger.info(`Événement modifié: ${eventId}`)

    return event
  } catch (error) {
    logger.error(`Erreur lors de la modification de l'événement: ${error.message}`)
    throw error
  }
}

/**
 * Supprimer un événement
 *
 * @param {string} eventId - ID de l'événement
 * @returns {Promise<Object>} - {deleted: true, id: eventId}
 * @throws {Error} Si l'événement n'existe pas
 */
export async function deleteEvent (eventId) {
  logger.info(`Suppression de l'événement: ${eventId}`)

  try {
    const event = await getEventById(eventId)
    await Event.deleteOne({ _id: eventId })

    logger.info(`Événement supprimé: ${eventId}`)

    return {
      deleted: true,
      id: eventId,
      name: event.name
    }
  } catch (error) {
    logger.error(`Erreur lors de la suppression de l'événement: ${error.message}`)
    throw error
  }
}

/**
 * Obtenir les statistiques des événements
 *
 * @returns {Promise<Object>} - Statistiques
 */
export async function getEventStats () {
  logger.info('Calcul des statistiques des événements')

  try {
    const stats = await Event.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ])

    const total = await Event.countDocuments()

    return {
      total,
      byStatus: stats.reduce((acc, stat) => {
        acc[stat._id] = stat.count
        return acc
      }, {}),
      openCount: await Event.countDocuments({ status: 'open' }),
      closedCount: await Event.countDocuments({ status: 'closed' })
    }
  } catch (error) {
    logger.error(`Erreur lors du calcul des statistiques: ${error.message}`)
    throw error
  }
}
