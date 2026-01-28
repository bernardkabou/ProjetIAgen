/**
 * Tests du BookService
 *
 * Teste la logique métier pour la gestion des livres
 * avec mocking des appels MongoDB
 */

import * as bookService from '../../src/services/bookService.js'
import { Book } from '../../src/models/Book.js'

// Mock du modèle Book
jest.mock('../../src/models/Book.js')

describe('BookService', () => {
  beforeEach(() => {
    // Nettoyer les mocks avant chaque test
    jest.clearAllMocks()
  })

  describe('addBooksBatch', () => {
    it('devrait ajouter plusieurs livres avec succès', async () => {
      const booksData = [
        {
          title: 'Le Seigneur des Anneaux',
          author: 'J.R.R. Tolkien',
          isbn: '9780544003415',
          year: 1954,
          stock: 5
        },
        {
          title: '1984',
          author: 'George Orwell',
          isbn: '9780451524935',
          year: 1949,
          stock: 3
        }
      ]

      // Mock Book.findOne pour retourner null (livre n'existe pas)
      Book.findOne = jest.fn().mockResolvedValue(null)

      // Mock du constructeur et save()
      const mockSave = jest.fn().mockResolvedValue({})
      Book.mockImplementation(() => ({
        save: mockSave
      }))

      const result = await bookService.addBooksBatch(booksData)

      expect(result.success).toBe(2)
      expect(result.failed).toBe(0)
      expect(result.errors).toHaveLength(0)
      expect(mockSave).toHaveBeenCalledTimes(2)
    })

    it('devrait rejeter si booksData n\'est pas un tableau', async () => {
      await expect(bookService.addBooksBatch(null)).rejects.toThrow(
        'Les données doivent être un tableau non vide'
      )
    })

    it('devrait rejeter si booksData est vide', async () => {
      await expect(bookService.addBooksBatch([])).rejects.toThrow(
        'Les données doivent être un tableau non vide'
      )
    })

    it('devrait gérer les doublons d\'ISBN', async () => {
      const booksData = [
        {
          title: 'Livre 1',
          author: 'Auteur 1',
          isbn: '9780544003415',
          year: 2020,
          stock: 5
        },
        {
          title: 'Livre 2',
          author: 'Auteur 2',
          isbn: '9780544003415', // ISBN en doublon
          year: 2021,
          stock: 3
        }
      ]

      // Le premier livre existe déjà
      Book.findOne = jest.fn()
        .mockResolvedValueOnce({ isbn: '9780544003415' })
        .mockResolvedValueOnce(null)

      const mockSave = jest.fn().mockResolvedValue({})
      Book.mockImplementation(() => ({
        save: mockSave
      }))

      const result = await bookService.addBooksBatch(booksData)

      expect(result.success).toBe(1)
      expect(result.failed).toBe(1)
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].message).toContain('existe déjà')
    })

    it('devrait gérer les champs manquants', async () => {
      const booksData = [
        {
          title: 'Livre incomplet',
          author: 'Auteur',
          // isbn manquant
          year: 2020,
          stock: 5
        }
      ]

      const result = await bookService.addBooksBatch(booksData)

      expect(result.success).toBe(0)
      expect(result.failed).toBe(1)
      expect(result.errors[0].message).toContain('Champs requis manquants')
    })
  })

  describe('getAllBooksInStock', () => {
    it('devrait récupérer les livres en stock avec pagination', async () => {
      const mockBooks = [
        { _id: '1', title: 'Livre 1', stock: 5 },
        { _id: '2', title: 'Livre 2', stock: 3 }
      ]

      const mockQuery = {
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue(mockBooks)
      }

      Book.find = jest.fn().mockReturnValue(mockQuery)
      Book.countDocuments = jest.fn().mockResolvedValue(10)

      const result = await bookService.getAllBooksInStock({
        limit: 50,
        skip: 0
      })

      expect(result.data).toHaveLength(2)
      expect(result.pagination.total).toBe(10)
      expect(result.pagination.hasMore).toBe(true)
      expect(Book.find).toHaveBeenCalledWith({ stock: { $gt: 0 } })
    })

    it('devrait respecter les limites de pagination', async () => {
      const mockQuery = {
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue([])
      }

      Book.find = jest.fn().mockReturnValue(mockQuery)
      Book.countDocuments = jest.fn().mockResolvedValue(0)

      await bookService.getAllBooksInStock({ limit: 2000 })

      // limit doit être cappé à 1000
      expect(mockQuery.limit).toHaveBeenCalledWith(1000)
    })

    it('devrait définir skip à 0 si négatif', async () => {
      const mockQuery = {
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        sort: jest.fn().mockResolvedValue([])
      }

      Book.find = jest.fn().mockReturnValue(mockQuery)
      Book.countDocuments = jest.fn().mockResolvedValue(0)

      await bookService.getAllBooksInStock({ skip: -10 })

      expect(mockQuery.skip).toHaveBeenCalledWith(0)
    })
  })

  describe('searchBooks', () => {
    it('devrait rechercher avec texte', async () => {
      const mockBooks = [
        { _id: '1', title: 'Le Seigneur', author: 'Tolkien' }
      ]

      const mockQuery = {
        select: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockBooks)
      }

      Book.find = jest.fn().mockReturnValue(mockQuery)
      Book.countDocuments = jest.fn().mockResolvedValue(1)

      const result = await bookService.searchBooks({
        search: 'Seigneur'
      })

      expect(result.data).toHaveLength(1)
      expect(Book.find).toHaveBeenCalled()
      expect(mockQuery.exec).toHaveBeenCalled()
    })

    it('devrait rechercher par auteur (case-insensitive)', async () => {
      const mockBooks = []

      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockBooks)
      }

      Book.find = jest.fn().mockReturnValue(mockQuery)
      Book.countDocuments = jest.fn().mockResolvedValue(0)

      await bookService.searchBooks({ author: 'Tolkien' })

      expect(Book.find).toHaveBeenCalled()
      const query = Book.find.mock.calls[0][0]
      expect(query.author).toBeDefined()
    })

    it('devrait filtrer par plage d\'années', async () => {
      const mockBooks = []

      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockBooks)
      }

      Book.find = jest.fn().mockReturnValue(mockQuery)
      Book.countDocuments = jest.fn().mockResolvedValue(0)

      await bookService.searchBooks({
        yearMin: 1940,
        yearMax: 1960
      })

      const query = Book.find.mock.calls[0][0]
      expect(query.year).toBeDefined()
      expect(query.year.$gte).toBe(1940)
      expect(query.year.$lte).toBe(1960)
    })

    it('devrait filtrer par stock minimum', async () => {
      const mockBooks = []

      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockBooks)
      }

      Book.find = jest.fn().mockReturnValue(mockQuery)
      Book.countDocuments = jest.fn().mockResolvedValue(0)

      await bookService.searchBooks({ minStock: 5 })

      const query = Book.find.mock.calls[0][0]
      expect(query.stock).toEqual({ $gte: 5 })
    })

    it('devrait retourner pagination correcte', async () => {
      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([{ _id: '1' }])
      }

      Book.find = jest.fn().mockReturnValue(mockQuery)
      Book.countDocuments = jest.fn().mockResolvedValue(100)

      const result = await bookService.searchBooks({
        limit: 10,
        skip: 20
      })

      expect(result.pagination.total).toBe(100)
      expect(result.pagination.skip).toBe(20)
      expect(result.pagination.limit).toBe(10)
      expect(result.pagination.hasMore).toBe(true)
    })
  })

  describe('getBookById', () => {
    it('devrait récupérer un livre par ID', async () => {
      const mockBook = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Test Book',
        author: 'Test Author'
      }

      Book.findById = jest.fn().mockResolvedValue(mockBook)

      const result = await bookService.getBookById('507f1f77bcf86cd799439011')

      expect(result).toEqual(mockBook)
      expect(Book.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011')
    })

    it('devrait lancer une erreur si livre non trouvé', async () => {
      Book.findById = jest.fn().mockResolvedValue(null)

      await expect(
        bookService.getBookById('invalid_id')
      ).rejects.toThrow('Livre introuvable')
    })
  })

  describe('getBookByISBN', () => {
    it('devrait récupérer un livre par ISBN', async () => {
      const mockBook = {
        _id: '507f1f77bcf86cd799439011',
        isbn: '9780544003415',
        title: 'Test Book'
      }

      Book.findOne = jest.fn().mockResolvedValue(mockBook)

      const result = await bookService.getBookByISBN('9780544003415')

      expect(result).toEqual(mockBook)
      expect(Book.findOne).toHaveBeenCalledWith({ isbn: '9780544003415' })
    })

    it('devrait lancer une erreur si ISBN non trouvé', async () => {
      Book.findOne = jest.fn().mockResolvedValue(null)

      await expect(
        bookService.getBookByISBN('invalid_isbn')
      ).rejects.toThrow('Livre introuvable')
    })
  })

  describe('getBookStats', () => {
    it('devrait retourner les statistiques des livres', async () => {
      const mockStats = {
        totalBooks: 50,
        totalStock: 250,
        avgStock: 5,
        minStock: 0,
        maxStock: 20,
        booksOutOfStock: 5
      }

      Book.aggregate = jest.fn().mockResolvedValue([mockStats])

      const result = await bookService.getBookStats()

      expect(result).toEqual(mockStats)
      expect(Book.aggregate).toHaveBeenCalled()
    })

    it('devrait retourner objet vide si pas de livres', async () => {
      Book.aggregate = jest.fn().mockResolvedValue([])

      const result = await bookService.getBookStats()

      expect(result).toEqual({})
    })

    it('devrait calculer les statistiques correctement', async () => {
      const mockStats = {
        _id: null,
        totalBooks: 100,
        totalStock: 500,
        avgStock: 5,
        minStock: 0,
        maxStock: 50,
        booksOutOfStock: 10
      }

      Book.aggregate = jest.fn().mockResolvedValue([mockStats])

      const result = await bookService.getBookStats()

      expect(result.totalBooks).toBe(100)
      expect(result.totalStock).toBe(500)
      expect(result.booksOutOfStock).toBe(10)
    })
  })
})
