/**
 * Store Pinia pour la gestion des événements
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiGet, apiPost, apiPut, apiDelete } from '@/services/apiService.js'
import { API_ENDPOINTS } from '@/config/api.js'

export const useEventStore = defineStore('events', () => {
  const events = ref([])
  const loading = ref(false)
  const error = ref(null)
  const pagination = ref({
    total: 0,
    limit: 50,
    skip: 0,
    hasMore: false
  })

  /**
   * Récupérer tous les événements
   */
  const fetchEvents = async (options = {}) => {
    loading.value = true
    error.value = null

    try {
      const params = new URLSearchParams()
      if (options.skip) params.append('skip', options.skip)
      if (options.limit) params.append('limit', options.limit)

      const response = await apiGet(
        `${API_ENDPOINTS.events.list}${params ? `?${params}` : ''}`
      )

      events.value = response.data.data || []
      pagination.value = response.data.pagination || {}

      return response
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des événements'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Récupérer les événements ouverts
   */
  const fetchOpenEvents = async (options = {}) => {
    loading.value = true
    error.value = null

    try {
      const params = new URLSearchParams()
      if (options.skip) params.append('skip', options.skip)
      if (options.limit) params.append('limit', options.limit)

      const response = await apiGet(
        `${API_ENDPOINTS.events.open}${params ? `?${params}` : ''}`
      )

      events.value = response.data.data || []
      pagination.value = response.data.pagination || {}

      return response
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des événements'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Créer un nouvel événement
   */
  const createEvent = async (eventData) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiPost(API_ENDPOINTS.events.create, eventData)
      events.value.push(response.data)
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la création de l\'événement'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Récupérer un événement par ID
   */
  const getEvent = async (id) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiGet(API_ENDPOINTS.events.getById(id))
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la récupération de l\'événement'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Fermer un événement
   */
  const closeEvent = async (id) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiPut(API_ENDPOINTS.events.close(id), {})
      const index = events.value.findIndex(e => e._id === id)
      if (index !== -1) {
        events.value[index] = response.data
      }
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la fermeture de l\'événement'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Supprimer un événement
   */
  const deleteEvent = async (id) => {
    loading.value = true
    error.value = null

    try {
      await apiDelete(API_ENDPOINTS.events.delete(id))
      events.value = events.value.filter(e => e._id !== id)
    } catch (err) {
      error.value = err.message || 'Erreur lors de la suppression de l\'événement'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtenir les statistiques des événements
   */
  const getStats = async () => {
    try {
      const response = await apiGet(API_ENDPOINTS.events.stats)
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la récupération des stats'
      throw err
    }
  }

  const totalEvents = computed(() => pagination.value.total || 0)
  const eventsCount = computed(() => events.value.length)

  return {
    // State
    events,
    loading,
    error,
    pagination,
    
    // Computed
    totalEvents,
    eventsCount,
    
    // Actions
    fetchEvents,
    fetchOpenEvents,
    createEvent,
    getEvent,
    closeEvent,
    deleteEvent,
    getStats
  }
})
