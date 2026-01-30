/**
 * Store Pinia pour la gestion des livres
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiGet, apiPost, apiPut, apiDelete } from '@/services/apiService.js'
import { API_ENDPOINTS } from '@/config/api.js'

export const useBookStore = defineStore('books', () => {
  const books = ref([])
  const loading = ref(false)
  const error = ref(null)
  const pagination = ref({
    total: 0,
    limit: 50,
    skip: 0,
    hasMore: false
  })

  /**
   * Récupérer tous les livres
   */
  const fetchBooks = async (options = {}) => {
    loading.value = true
    error.value = null

    try {
      const params = new URLSearchParams()
      if (options.skip) params.append('skip', options.skip)
      if (options.limit) params.append('limit', options.limit)

      const response = await apiGet(
        `${API_ENDPOINTS.books.list}${params ? `?${params}` : ''}`
      )

      books.value = response.data.data || []
      pagination.value = response.data.pagination || {}

      return response
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des livres'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Rechercher des livres
   */
  const searchBooks = async (query) => {
    loading.value = true
    error.value = null

    try {
      const params = new URLSearchParams()
      if (query.search) params.append('search', query.search)
      if (query.author) params.append('author', query.author)
      if (query.isbn) params.append('isbn', query.isbn)

      const response = await apiGet(
        `${API_ENDPOINTS.books.search}?${params}`
      )

      books.value = response.data.data || []
      pagination.value = response.data.pagination || {}

      return response
    } catch (err) {
      error.value = err.message || 'Erreur lors de la recherche'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Récupérer un livre par ID
   */
  const getBook = async (id) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiGet(API_ENDPOINTS.books.getById(id))
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la récupération du livre'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Ajouter un nouveau livre
   */
  const addBook = async (bookData) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiPost(API_ENDPOINTS.books.create, bookData)
      books.value.push(response.data)
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la création du livre'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Ajouter plusieurs livres (batch)
   */
  const addBooksBatch = async (booksData) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiPost(API_ENDPOINTS.books.batch, {
        books: booksData
      })
      return response
    } catch (err) {
      error.value = err.message || 'Erreur lors de l\'import des livres'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Mettre à jour un livre
   */
  const updateBook = async (id, bookData) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiPut(API_ENDPOINTS.books.update(id), bookData)
      const index = books.value.findIndex(b => b._id === id)
      if (index !== -1) {
        books.value[index] = response.data
      }
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la mise à jour du livre'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Supprimer un livre
   */
  const deleteBook = async (id) => {
    loading.value = true
    error.value = null

    try {
      await apiDelete(API_ENDPOINTS.books.delete(id))
      books.value = books.value.filter(b => b._id !== id)
    } catch (err) {
      error.value = err.message || 'Erreur lors de la suppression du livre'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtenir les statistiques des livres
   */
  const getStats = async () => {
    try {
      const response = await apiGet(API_ENDPOINTS.books.stats)
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la récupération des stats'
      throw err
    }
  }

  const totalBooks = computed(() => pagination.value.total || 0)
  const booksCount = computed(() => books.value.length)

  return {
    // State
    books,
    loading,
    error,
    pagination,
    
    // Computed
    totalBooks,
    booksCount,
    
    // Actions
    fetchBooks,
    searchBooks,
    getBook,
    addBook,
    addBooksBatch,
    updateBook,
    deleteBook,
    getStats
  }
})
