/**
 * Tests du EventService
 *
 * Teste la logique métier pour la gestion des événements
 * avec mocking des appels MongoDB
 */

import * as eventService from '../../src/services/eventService.js'
import { Event } from '../../src/models/Event.js'

// Mock du modèle Event
jest.mock('../../src/models/Event.js')

describe('EventService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('createEvent', () => {
    it('devrait créer un événement avec succès', async () => {
      const eventData = {
        name: 'Rencontre auteur',
        date: new Date('2026-03-15T14:00:00Z'),
        description: 'Une belle rencontre'
      }

      const mockEvent = {
        ...eventData,
        status: 'open',
        save: jest.fn().mockResolvedValue({})
      }

      Event.mockImplementation(() => mockEvent)

      const result = await eventService.createEvent(eventData)

      expect(result).toBeDefined()
      expect(mockEvent.save).toHaveBeenCalled()
    })

    it('devrait rejeter si nom vide', async () => {
      await expect(
        eventService.createEvent({
          name: '',
          date: new Date('2026-03-15T14:00:00Z')
        })
      ).rejects.toThrow('nom')
    })

    it('devrait rejeter si date manquante', async () => {
      await expect(
        eventService.createEvent({
          name: 'Événement'
        })
      ).rejects.toThrow('date')
    })

    it('devrait rejeter si date dans le passé', async () => {
      const pastDate = new Date('2020-01-01T00:00:00Z')

      await expect(
        eventService.createEvent({
          name: 'Événement passé',
          date: pastDate
        })
      ).rejects.toThrow('futur')
    })

    it('devrait rejeter si format de date invalide', async () => {
      await expect(
        eventService.createEvent({
          name: 'Événement',
          date: 'invalid-date'
        })
      ).rejects.toThrow('format')
    })

    it('devrait trimmer les espaces du nom', async () => {
      const eventData = {
        name: '  Événement avec espaces  ',
        date: new Date('2026-03-15T14:00:00Z')
      }

      const mockEvent = {
        name: 'Événement avec espaces',
        date: eventData.date,
        status: 'open',
        save: jest.fn().mockResolvedValue({})
      }

      Event.mockImplementation((data) => {
        expect(data.name).toBe('Événement avec espaces')
        return mockEvent
      })

      await eventService.createEvent(eventData)
    })
  })

  describe('closeEvent', () => {
    it('devrait fermer un événement avec succès', async () => {
      const mockEvent = {
        _id: '507f1f77bcf86cd799439011',
        status: 'open',
        closeEvent: jest.fn().mockResolvedValue({})
      }

      Event.findById = jest.fn().mockResolvedValue(mockEvent)

      const result = await eventService.closeEvent('507f1f77bcf86cd799439011')

      expect(mockEvent.closeEvent).toHaveBeenCalled()
      expect(result).toBeDefined()
    })

    it('devrait rejeter si événement introuvable', async () => {
      Event.findById = jest.fn().mockResolvedValue(null)

      await expect(
        eventService.closeEvent('invalid_id')
      ).rejects.toThrow('introuvable')
    })

    it('devrait rejeter si événement déjà fermé', async () => {
      const mockEvent = {
        _id: '507f1f77bcf86cd799439011',
        status: 'closed'
      }

      Event.findById = jest.fn().mockResolvedValue(mockEvent)

      await expect(
        eventService.closeEvent('507f1f77bcf86cd799439011')
      ).rejects.toThrow('déjà fermé')
    })
  })

  describe('getEventById', () => {
    it('devrait récupérer un événement par ID', async () => {
      const mockEvent = {
        _id: '507f1f77bcf86cd799439011',
        name: 'Test Event',
        status: 'open'
      }

      Event.findById = jest.fn().mockResolvedValue(mockEvent)

      const result = await eventService.getEventById('507f1f77bcf86cd799439011')

      expect(result).toEqual(mockEvent)
      expect(Event.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011')
    })

    it('devrait rejeter si événement introuvable', async () => {
      Event.findById = jest.fn().mockResolvedValue(null)

      await expect(
        eventService.getEventById('invalid_id')
      ).rejects.toThrow('introuvable')
    })
  })

  describe('getOpenEvents', () => {
    it('devrait lister les événements ouverts', async () => {
      const mockEvents = [
        { _id: '1', name: 'Event 1', status: 'open' }
      ]

      const mockQuery = {
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(mockEvents)
      }

      Event.findOpenEvents = jest.fn().mockReturnValue(mockQuery)
      Event.countDocuments = jest.fn().mockResolvedValue(5)

      const result = await eventService.getOpenEvents({
        limit: 50,
        skip: 0
      })

      expect(result.data).toHaveLength(1)
      expect(result.pagination.total).toBe(5)
    })
  })

  describe('getClosedEvents', () => {
    it('devrait lister les événements fermés', async () => {
      const mockEvents = [
        { _id: '1', name: 'Past Event', status: 'closed' }
      ]

      const mockQuery = {
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        mockResolvedValue: mockEvents
      }

      Event.findClosedEvents = jest.fn().mockReturnValue(mockQuery)
      Event.countDocuments = jest.fn().mockResolvedValue(3)

      // Mock le comportement de la chaîne
      mockQuery.limit.mockReturnValue(mockQuery)
      mockQuery.skip.mockResolvedValue(mockEvents)

      const result = await eventService.getClosedEvents({
        limit: 50,
        skip: 0
      })

      expect(result.pagination.total).toBe(3)
    })
  })

  describe('getAllEvents', () => {
    it('devrait lister tous les événements', async () => {
      const mockEvents = [
        { _id: '1', status: 'open' },
        { _id: '2', status: 'closed' }
      ]

      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockResolvedValue(mockEvents)
      }

      Event.find = jest.fn().mockReturnValue(mockQuery)
      Event.countDocuments = jest.fn().mockResolvedValue(2)

      const result = await eventService.getAllEvents()

      expect(result.data).toHaveLength(2)
      expect(result.pagination.total).toBe(2)
    })

    it('devrait filtrer par statut', async () => {
      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockResolvedValue([])
      }

      Event.find = jest.fn().mockReturnValue(mockQuery)
      Event.countDocuments = jest.fn().mockResolvedValue(0)

      await eventService.getAllEvents({ status: 'open' })

      expect(Event.find).toHaveBeenCalledWith({ status: 'open' })
    })
  })

  describe('searchEvents', () => {
    it('devrait rechercher des événements par texte', async () => {
      const mockEvents = [
        { _id: '1', name: 'Rencontre Tolkien' }
      ]

      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockResolvedValue(mockEvents)
      }

      Event.find = jest.fn().mockReturnValue(mockQuery)
      Event.countDocuments = jest.fn().mockResolvedValue(1)

      const result = await eventService.searchEvents('Tolkien')

      expect(result.data).toHaveLength(1)
      expect(Event.find).toHaveBeenCalled()
    })

    it('devrait rejeter si searchText vide', async () => {
      await expect(
        eventService.searchEvents('')
      ).rejects.toThrow('ne peut pas être vide')
    })
  })

  describe('updateEvent', () => {
    it('devrait modifier un événement ouvert', async () => {
      const mockEvent = {
        _id: '507f1f77bcf86cd799439011',
        name: 'Old Name',
        date: new Date('2026-03-15T14:00:00Z'),
        description: 'Old description',
        status: 'open',
        isOpen: jest.fn().mockReturnValue(true),
        save: jest.fn().mockResolvedValue({})
      }

      Event.findById = jest.fn().mockResolvedValue(mockEvent)

      const result = await eventService.updateEvent(
        '507f1f77bcf86cd799439011',
        { name: 'New Name' }
      )

      expect(mockEvent.name).toBe('New Name')
      expect(mockEvent.save).toHaveBeenCalled()
    })

    it('devrait rejeter si événement fermé', async () => {
      const mockEvent = {
        status: 'closed',
        isOpen: jest.fn().mockReturnValue(false)
      }

      Event.findById = jest.fn().mockResolvedValue(mockEvent)

      await expect(
        eventService.updateEvent('507f1f77bcf86cd799439011', {})
      ).rejects.toThrow('ouverts')
    })

    it('devrait valider la nouvelle date', async () => {
      const mockEvent = {
        status: 'open',
        isOpen: jest.fn().mockReturnValue(true)
      }

      Event.findById = jest.fn().mockResolvedValue(mockEvent)

      await expect(
        eventService.updateEvent('507f1f77bcf86cd799439011', {
          date: new Date('2020-01-01T00:00:00Z')
        })
      ).rejects.toThrow()
    })
  })

  describe('deleteEvent', () => {
    it('devrait supprimer un événement', async () => {
      const mockEvent = {
        _id: '507f1f77bcf86cd799439011',
        name: 'Event to delete'
      }

      Event.findById = jest.fn().mockResolvedValue(mockEvent)
      Event.deleteOne = jest.fn().mockResolvedValue({})

      const result = await eventService.deleteEvent('507f1f77bcf86cd799439011')

      expect(result.deleted).toBe(true)
      expect(Event.deleteOne).toHaveBeenCalledWith({
        _id: '507f1f77bcf86cd799439011'
      })
    })

    it('devrait rejeter si événement introuvable', async () => {
      Event.findById = jest.fn().mockResolvedValue(null)

      await expect(
        eventService.deleteEvent('invalid_id')
      ).rejects.toThrow('introuvable')
    })
  })

  describe('getEventStats', () => {
    it('devrait retourner les statistiques des événements', async () => {
      const mockStats = [
        { _id: 'open', count: 5 },
        { _id: 'closed', count: 3 }
      ]

      Event.aggregate = jest.fn().mockResolvedValue(mockStats)
      Event.countDocuments = jest.fn()
        .mockResolvedValueOnce(8) // total
        .mockResolvedValueOnce(5) // open
        .mockResolvedValueOnce(3) // closed

      const result = await eventService.getEventStats()

      expect(result.total).toBe(8)
      expect(result.openCount).toBe(5)
      expect(result.closedCount).toBe(3)
    })
  })
})
