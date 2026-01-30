<template>
  <div class="orders-page">
    <h1>🛒 Gestion des Commandes</h1>

    <!-- Formulaire de création -->
    <div class="form-card">
      <h2>Créer une commande</h2>
      <form @submit.prevent="createOrderForm" class="order-form">
        <div class="form-group">
          <label>Sélectionner des livres:</label>
          <div class="books-selector">
            <div v-if="bookStore.books.length === 0" class="empty-books">
              <p>Aucun livre disponible. Allez à la page des livres pour en ajouter.</p>
            </div>
            <div v-else class="books-grid">
              <div v-for="book in bookStore.books" :key="book._id" class="book-item">
                <input
                  type="checkbox"
                  :id="`book-${book._id}`"
                  :value="book._id"
                  v-model="selectedBooks"
                />
                <label :for="`book-${book._id}`">
                  <strong>{{ book.title }}</strong><br />
                  <small>{{ book.author }} - Stock: {{ book.stock }}</small>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div v-if="selectedBooks.length > 0" class="quantities">
          <h3>Quantités:</h3>
          <div class="quantities-grid">
            <div v-for="bookId in selectedBooks" :key="bookId" class="quantity-control">
              <label>{{ getBookTitle(bookId) }}:</label>
              <input
                v-model.number="quantities[bookId]"
                type="number"
                min="1"
                :max="getBookStock(bookId)"
                class="input"
              />
            </div>
          </div>
        </div>

        <button type="submit" :disabled="orderStore.loading || selectedBooks.length === 0" class="btn btn-primary">
          {{ orderStore.loading ? 'Création en cours...' : '✅ Créer la commande' }}
        </button>
      </form>
    </div>

    <!-- Messages -->
    <div v-if="orderStore.error" class="alert alert-error">
      ❌ {{ orderStore.error }}
    </div>

    <div v-if="successMessage" class="alert alert-success">
      ✅ {{ successMessage }}
    </div>

    <!-- Contrôles -->
    <div class="controls">
      <button @click="loadOrders" :disabled="orderStore.loading" class="btn btn-secondary">
        🔄 Charger les commandes
      </button>
    </div>

    <!-- Loader -->
    <div v-if="orderStore.loading" class="loading">
      ⏳ Chargement...
    </div>

    <!-- Liste des commandes -->
    <div v-else class="orders-list">
      <h2>Commandes ({{ orderStore.totalOrders }})</h2>

      <div v-if="orderStore.orders.length === 0" class="empty-state">
        <p>📭 Aucune commande</p>
      </div>

      <div v-else class="orders-grid">
        <div v-for="order in orderStore.orders" :key="order._id" class="order-card">
          <div class="order-header">
            <h3>Commande #{{ order._id.slice(-6) }}</h3>
            <span :class="['status', `status-${order.status}`]">{{ order.status }}</span>
          </div>

          <div class="order-body">
            <p><strong>Date:</strong> {{ formatDate(order.date) }}</p>
            <p><strong>Articles:</strong> {{ order.items.length }}</p>

            <div class="items-list">
              <div v-for="item in order.items" :key="item._id" class="item">
                <span class="item-title">{{ item.bookId?.title || 'Livre supprimé' }}</span>
                <span class="item-qty">x{{ item.quantity }}</span>
              </div>
            </div>
          </div>

          <div class="order-actions">
            <button
              v-if="order.status === 'pending'"
              @click="confirmOrder(order._id)"
              class="btn btn-small btn-success"
            >
              ✅ Confirmer
            </button>
            <button
              v-if="order.status !== 'cancelled'"
              @click="cancelOrder(order._id)"
              class="btn btn-small btn-delete"
            >
              ❌ Annuler
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useOrderStore } from '@/stores/orderStore.js'
import { useBookStore } from '@/stores/bookStore.js'

const orderStore = useOrderStore()
const bookStore = useBookStore()
const successMessage = ref('')
const selectedBooks = ref([])
const quantities = ref({})

/**
 * Charger les commandes
 */
const loadOrders = async () => {
  try {
    await orderStore.fetchOrders()
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Charger les livres disponibles
 */
const loadBooks = async () => {
  try {
    if (bookStore.books.length === 0) {
      await bookStore.fetchBooks()
    }
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Créer une commande
 */
const createOrderForm = async () => {
  if (selectedBooks.value.length === 0) {
    alert('Veuillez sélectionner au moins un livre')
    return
  }

  const items = selectedBooks.value.map(bookId => ({
    bookId,
    quantity: quantities.value[bookId] || 1
  }))

  try {
    await orderStore.createOrder(items)

    successMessage.value = '✅ Commande créée avec succès!'
    setTimeout(() => {
      successMessage.value = ''
    }, 3000)

    selectedBooks.value = []
    quantities.value = {}
    await loadOrders()
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Confirmer une commande
 */
const confirmOrder = async (id) => {
  try {
    await orderStore.confirmOrder(id)
    successMessage.value = '✅ Commande confirmée!'
    setTimeout(() => {
      successMessage.value = ''
    }, 3000)
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Annuler une commande
 */
const cancelOrder = async (id) => {
  if (confirm('Êtes-vous sûr?')) {
    try {
      await orderStore.cancelOrder(id)
      successMessage.value = '✅ Commande annulée!'
      setTimeout(() => {
        successMessage.value = ''
      }, 3000)
    } catch (error) {
      console.error('Erreur:', error)
    }
  }
}

/**
 * Obtenir le titre d'un livre
 */
const getBookTitle = (bookId) => {
  return bookStore.books.find(b => b._id === bookId)?.title || 'Livre inconnu'
}

/**
 * Obtenir le stock d'un livre
 */
const getBookStock = (bookId) => {
  return bookStore.books.find(b => b._id === bookId)?.stock || 0
}

/**
 * Formater une date
 */
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('fr-FR')
}

// Charger au montage
onMounted(async () => {
  await loadBooks()
  await loadOrders()
})
</script>

<style scoped>
.orders-page {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

h1 {
  color: #fff;
  margin-bottom: 2rem;
  font-size: 2rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

h2 {
  color: #fff;
  margin-bottom: 1.5rem;
  font-size: 1.3rem;
}

.form-card,
.orders-list {
  background: white;
  border-radius: 8px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.order-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #333;
}

.books-selector {
  background-color: #f9f9f9;
  border: 2px solid #e0e0e0;
  border-radius: 4px;
  padding: 1rem;
  max-height: 300px;
  overflow-y: auto;
}

.books-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}

.book-item {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.75rem;
  background: white;
  border-radius: 4px;
  border: 1px solid #e0e0e0;
}

.book-item input[type='checkbox'] {
  margin-top: 0.25rem;
  cursor: pointer;
}

.book-item label {
  flex: 1;
  cursor: pointer;
  margin: 0;
}

.book-item small {
  color: #666;
  display: block;
  margin-top: 0.25rem;
}

.empty-books {
  text-align: center;
  color: #999;
  padding: 2rem;
}

.quantities {
  background-color: #f9f9f9;
  padding: 1rem;
  border-radius: 4px;
  margin: 1rem 0;
}

.quantities h3 {
  margin-bottom: 1rem;
  color: #333;
}

.quantities-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
}

.quantity-control {
  display: flex;
  flex-direction: column;
}

.quantity-control label {
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: #333;
  font-size: 0.9rem;
}

.input {
  padding: 0.5rem;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 1rem;
}

/* Button styles */
.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  width: 100%;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #333;
}

.btn-small {
  padding: 0.4rem 0.8rem;
  font-size: 0.9rem;
}

.btn-success {
  background-color: #4caf50;
  color: white;
}

.btn-delete {
  background-color: #f44336;
  color: white;
}

/* Alert styles */
.alert {
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1rem;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    transform: translateX(-20px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.alert-error {
  background-color: #ffebee;
  color: #c62828;
  border-left: 4px solid #c62828;
}

.alert-success {
  background-color: #e8f5e9;
  color: #2e7d32;
  border-left: 4px solid #2e7d32;
}

/* Controls */
.controls {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

/* Loading */
.loading {
  background: white;
  border-radius: 8px;
  padding: 3rem;
  text-align: center;
  font-size: 1.2rem;
  color: #666;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

/* Orders grid */
.orders-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.order-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background: #f9f9f9;
  transition: all 0.3s ease;
}

.order-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.order-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-header h3 {
  margin: 0;
  font-size: 1.1rem;
}

.status {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  background-color: rgba(255, 255, 255, 0.2);
}

.status-pending {
  background-color: #ff9800;
}

.status-confirmed {
  background-color: #4caf50;
}

.status-cancelled {
  background-color: #f44336;
}

.order-body {
  padding: 1rem;
}

.order-body p {
  margin: 0.5rem 0;
  color: #333;
}

.items-list {
  margin: 1rem 0;
  padding-top: 1rem;
  border-top: 1px solid #e0e0e0;
}

.item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  font-size: 0.9rem;
}

.item-title {
  color: #667eea;
  font-weight: 500;
}

.item-qty {
  color: #666;
}

.order-actions {
  padding: 1rem;
  background: white;
  display: flex;
  gap: 0.5rem;
}

/* Empty state */
.empty-state {
  text-align: center;
  padding: 3rem;
  color: #999;
  font-size: 1.1rem;
}

@media (max-width: 768px) {
  .books-grid {
    grid-template-columns: 1fr;
  }

  .quantities-grid {
    grid-template-columns: 1fr;
  }

  .orders-grid {
    grid-template-columns: 1fr;
  }
}
</style>
