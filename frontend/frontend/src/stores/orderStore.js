/**
 * Store Pinia pour la gestion des commandes
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiGet, apiPost, apiPut } from '@/services/apiService.js'
import { API_ENDPOINTS } from '@/config/api.js'

export const useOrderStore = defineStore('orders', () => {
  const orders = ref([])
  const loading = ref(false)
  const error = ref(null)
  const pagination = ref({
    total: 0,
    limit: 50,
    skip: 0,
    hasMore: false
  })

  /**
   * Récupérer toutes les commandes
   */
  const fetchOrders = async (options = {}) => {
    loading.value = true
    error.value = null

    try {
      const params = new URLSearchParams()
      if (options.skip) params.append('skip', options.skip)
      if (options.limit) params.append('limit', options.limit)

      const response = await apiGet(
        `${API_ENDPOINTS.orders.list}${params ? `?${params}` : ''}`
      )

      orders.value = response.data.data || []
      pagination.value = response.data.pagination || {}

      return response
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des commandes'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Créer une nouvelle commande
   */
  const createOrder = async (items) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiPost(API_ENDPOINTS.orders.create, { items })
      orders.value.push(response.data)
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la création de la commande'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Récupérer une commande par ID
   */
  const getOrder = async (id) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiGet(API_ENDPOINTS.orders.getById(id))
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la récupération de la commande'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Confirmer une commande
   */
  const confirmOrder = async (id) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiPut(API_ENDPOINTS.orders.confirm(id), {})
      const index = orders.value.findIndex(o => o._id === id)
      if (index !== -1) {
        orders.value[index] = response.data
      }
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la confirmation'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Annuler une commande
   */
  const cancelOrder = async (id) => {
    loading.value = true
    error.value = null

    try {
      const response = await apiPut(API_ENDPOINTS.orders.cancel(id), {})
      const index = orders.value.findIndex(o => o._id === id)
      if (index !== -1) {
        orders.value[index] = response.data
      }
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de l\'annulation'
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtenir les statistiques des commandes
   */
  const getStats = async () => {
    try {
      const response = await apiGet(API_ENDPOINTS.orders.stats)
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la récupération des stats'
      throw err
    }
  }

  const totalOrders = computed(() => pagination.value.total || 0)
  const ordersCount = computed(() => orders.value.length)

  return {
    // State
    orders,
    loading,
    error,
    pagination,
    
    // Computed
    totalOrders,
    ordersCount,
    
    // Actions
    fetchOrders,
    createOrder,
    getOrder,
    confirmOrder,
    cancelOrder,
    getStats
  }
})
