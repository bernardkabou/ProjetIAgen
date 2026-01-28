/**
 * Tests du OrderService
 *
 * Teste la logique métier pour la gestion des commandes
 * avec mocking des appels MongoDB
 */

import * as orderService from '../../src/services/orderService.js'
import { Order } from '../../src/models/Order.js'
import { Book } from '../../src/models/Book.js'

// Mock des modèles
jest.mock('../../src/models/Order.js')
jest.mock('../../src/models/Book.js')

describe('OrderService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('checkStock', () => {
    it('devrait retourner available=true si stock suffisant', async () => {
      const items = [
        { bookId: '507f1f77bcf86cd799439011', quantity: 2 }
      ]

      const mockBook = { _id: '507f1f77bcf86cd799439011', stock: 5 }
      Book.findById = jest.fn().mockResolvedValue(mockBook)

      const result = await orderService.checkStock(items)

      expect(result.available).toBe(true)
      expect(result.unavailableItems).toHaveLength(0)
    })

    it('devrait retourner available=false si stock insuffisant', async () => {
      const items = [
        { bookId: '507f1f77bcf86cd799439011', quantity: 10 }
      ]

      const mockBook = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Test Book',
        stock: 5
      }
      Book.findById = jest.fn().mockResolvedValue(mockBook)

      const result = await orderService.checkStock(items)

      expect(result.available).toBe(false)
      expect(result.unavailableItems).toHaveLength(1)
      expect(result.unavailableItems[0].requested).toBe(10)
      expect(result.unavailableItems[0].available).toBe(5)
    })

    it('devrait rejeter si items n\'est pas un tableau', async () => {
      await expect(orderService.checkStock(null)).rejects.toThrow(
        'Les articles doivent être un tableau non vide'
      )
    })

    it('devrait rejeter si items est vide', async () => {
      await expect(orderService.checkStock([])).rejects.toThrow(
        'Les articles doivent être un tableau non vide'
      )
    })

    it('devrait gérer les livres introuvables', async () => {
      const items = [
        { bookId: '507f1f77bcf86cd799439011', quantity: 2 }
      ]

      Book.findById = jest.fn().mockResolvedValue(null)

      const result = await orderService.checkStock(items)

      expect(result.available).toBe(false)
      expect(result.unavailableItems[0].reason).toBe('Livre introuvable')
    })

    it('devrait valider les quantités', async () => {
      const items = [
        { bookId: '507f1f77bcf86cd799439011', quantity: 0 }
      ]

      await expect(orderService.checkStock(items)).rejects.toThrow()
    })

    it('devrait vérifier plusieurs articles', async () => {
      const items = [
        { bookId: '507f1f77bcf86cd799439011', quantity: 2 },
        { bookId: '507f1f77bcf86cd799439012', quantity: 3 }
      ]

      Book.findById = jest.fn()
        .mockResolvedValueOnce({ stock: 5 })
        .mockResolvedValueOnce({ stock: 2 })

      const result = await orderService.checkStock(items)

      expect(result.available).toBe(false)
      expect(result.unavailableItems).toHaveLength(1)
    })
  })

  describe('createOrder', () => {
    it('devrait créer une commande avec succès', async () => {
      const items = [
        { bookId: '507f1f77bcf86cd799439011', quantity: 2 }
      ]

      // Mock checkStock
      const mockBook = { _id: '507f1f77bcf86cd799439011', stock: 5 }
      Book.findById = jest.fn().mockResolvedValue(mockBook)

      // Mock Order.save()
      const mockOrder = {
        _id: '607f1f77bcf86cd799439011',
        items,
        status: 'pending',
        populate: jest.fn().mockResolvedValue({
          _id: '607f1f77bcf86cd799439011',
          items: [{ bookId: mockBook, quantity: 2 }],
          status: 'pending'
        })
      }

      Order.mockImplementation(() => mockOrder)

      const result = await orderService.createOrder(items)

      expect(result).toBeDefined()
      expect(mockOrder.populate).toHaveBeenCalledWith('items.bookId')
    })

    it('devrait rejeter si stock insuffisant', async () => {
      const items = [
        { bookId: '507f1f77bcf86cd799439011', quantity: 10 }
      ]

      const mockBook = { _id: '507f1f77bcf86cd799439011', stock: 5 }
      Book.findById = jest.fn().mockResolvedValue(mockBook)

      await expect(orderService.createOrder(items)).rejects.toThrow(
        'Stock insuffisant'
      )
    })
  })

  describe('updateStockAfterOrder', () => {
    it('devrait décrémenter le stock correctement', async () => {
      const mockBook = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Test Book',
        stock: 5,
        decrementStock: jest.fn().mockResolvedValue({})
      }

      const mockOrder = {
        _id: '607f1f77bcf86cd799439011',
        status: 'pending',
        items: [{ bookId: mockBook, quantity: 2 }],
        populate: jest.fn().mockReturnThis()
      }

      Order.findById = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockOrder)
      })

      const result = await orderService.updateStockAfterOrder(
        '607f1f77bcf86cd799439011'
      )

      expect(result.success).toBe(true)
      expect(result.decremented).toBe(1)
      expect(mockBook.decrementStock).toHaveBeenCalledWith(2)
    })

    it('devrait rejeter si commande introuvable', async () => {
      Order.findById = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(null)
      })

      await expect(
        orderService.updateStockAfterOrder('invalid_id')
      ).rejects.toThrow('Commande introuvable')
    })

    it('devrait rejeter si statut invalide', async () => {
      const mockOrder = {
        _id: '607f1f77bcf86cd799439011',
        status: 'delivered',
        items: []
      }

      Order.findById = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockOrder)
      })

      await expect(
        orderService.updateStockAfterOrder('607f1f77bcf86cd799439011')
      ).rejects.toThrow('statut')
    })
  })

  describe('getOrders', () => {
    it('devrait lister les commandes avec pagination', async () => {
      const mockOrders = [
        { _id: '1', status: 'pending' }
      ]

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockResolvedValue(mockOrders)
      }

      Order.find = jest.fn().mockReturnValue(mockQuery)
      Order.countDocuments = jest.fn().mockResolvedValue(10)

      const result = await orderService.getOrders({ limit: 50, skip: 0 })

      expect(result.data).toHaveLength(1)
      expect(result.pagination.total).toBe(10)
    })

    it('devrait filtrer par statut', async () => {
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockResolvedValue([])
      }

      Order.find = jest.fn().mockReturnValue(mockQuery)
      Order.countDocuments = jest.fn().mockResolvedValue(0)

      await orderService.getOrders({ status: 'pending' })

      expect(Order.find).toHaveBeenCalledWith({ status: 'pending' })
    })
  })

  describe('confirmOrder', () => {
    it('devrait confirmer une commande et décrémenter le stock', async () => {
      const mockBook = {
        decrementStock: jest.fn().mockResolvedValue({})
      }

      const mockOrder = {
        _id: '607f1f77bcf86cd799439011',
        status: 'pending',
        items: [{ bookId: mockBook, quantity: 2 }],
        updateStatus: jest.fn().mockResolvedValue({}),
        populate: jest.fn().mockReturnThis()
      }

      Order.findById = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockOrder)
      })

      await orderService.confirmOrder('607f1f77bcf86cd799439011')

      expect(mockBook.decrementStock).toHaveBeenCalledWith(2)
      expect(mockOrder.updateStatus).toHaveBeenCalledWith('confirmed')
    })
  })

  describe('cancelOrder', () => {
    it('devrait annuler une commande et restaurer le stock', async () => {
      const mockBook = {
        incrementStock: jest.fn().mockResolvedValue({})
      }

      const mockOrder = {
        _id: '607f1f77bcf86cd799439011',
        status: 'confirmed',
        items: [{ bookId: mockBook, quantity: 2 }],
        updateStatus: jest.fn().mockResolvedValue({}),
        populate: jest.fn().mockReturnThis()
      }

      Order.findById = jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockOrder)
      })

      await orderService.cancelOrder('607f1f77bcf86cd799439011')

      expect(mockBook.incrementStock).toHaveBeenCalledWith(2)
      expect(mockOrder.updateStatus).toHaveBeenCalledWith('cancelled')
    })
  })

  describe('getOrderStats', () => {
    it('devrait retourner les statistiques des commandes', async () => {
      const mockStats = [
        { _id: 'pending', count: 5 },
        { _id: 'confirmed', count: 3 }
      ]

      Order.aggregate = jest.fn().mockResolvedValue(mockStats)
      Order.countDocuments = jest.fn().mockResolvedValue(8)

      const result = await orderService.getOrderStats()

      expect(result.total).toBe(8)
      expect(result.byStatus.pending).toBe(5)
      expect(result.byStatus.confirmed).toBe(3)
    })
  })
})
