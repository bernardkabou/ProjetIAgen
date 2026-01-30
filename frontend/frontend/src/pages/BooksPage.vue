<template>
  <div class="books-page">
    <h1>📚 Gestion des Livres</h1>

    <!-- Formulaire d'ajout -->
    <div class="form-card">
      <h2>Ajouter un livre</h2>
      <form @submit.prevent="addBook" class="book-form">
        <div class="form-group">
          <input
            v-model="newBook.title"
            type="text"
            placeholder="Titre du livre"
            required
            class="input"
          />
        </div>

        <div class="form-row">
          <div class="form-group">
            <input
              v-model="newBook.author"
              type="text"
              placeholder="Auteur"
              required
              class="input"
            />
          </div>
          <div class="form-group">
            <input
              v-model="newBook.isbn"
              type="text"
              placeholder="ISBN"
              required
              class="input"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <input
              v-model.number="newBook.year"
              type="number"
              placeholder="Année"
              required
              class="input"
            />
          </div>
          <div class="form-group">
            <input
              v-model.number="newBook.stock"
              type="number"
              placeholder="Stock"
              required
              min="1"
              class="input"
            />
          </div>
        </div>

        <button type="submit" :disabled="bookStore.loading" class="btn btn-primary">
          {{ bookStore.loading ? 'Ajout en cours...' : 'Ajouter le livre' }}
        </button>
      </form>
    </div>

    <!-- Messages -->
    <div v-if="bookStore.error" class="alert alert-error">
      ❌ {{ bookStore.error }}
    </div>

    <div v-if="successMessage" class="alert alert-success">
      ✅ {{ successMessage }}
    </div>

    <!-- Contrôles -->
    <div class="controls">
      <button @click="loadBooks" :disabled="bookStore.loading" class="btn btn-secondary">
        🔄 Charger les livres
      </button>
      <div class="search-box">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Rechercher un livre..."
          @keyup.enter="search"
          class="input"
        />
        <button @click="search" :disabled="bookStore.loading" class="btn btn-secondary">
          🔍 Rechercher
        </button>
      </div>
    </div>

    <!-- Loader -->
    <div v-if="bookStore.loading" class="loading">
      ⏳ Chargement...
    </div>

    <!-- Liste des livres -->
    <div v-else class="books-list">
      <h2>Livres ({{ bookStore.totalBooks }})</h2>

      <div v-if="bookStore.books.length === 0" class="empty-state">
        <p>📭 Aucun livre trouvé</p>
      </div>

      <div v-else class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Titre</th>
              <th>Auteur</th>
              <th>ISBN</th>
              <th>Année</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="book in bookStore.books" :key="book._id" class="book-row">
              <td class="title">{{ book.title }}</td>
              <td>{{ book.author }}</td>
              <td class="isbn">{{ book.isbn }}</td>
              <td>{{ book.year }}</td>
              <td>
                <span :class="{ 'stock-low': book.stock < 3, 'stock-ok': book.stock >= 3 }">
                  {{ book.stock }}
                </span>
              </td>
              <td class="actions">
                <button
                  @click="editBook(book)"
                  class="btn btn-small btn-edit"
                  title="Modifier"
                >
                  ✏️
                </button>
                <button
                  @click="deleteBook(book._id)"
                  class="btn btn-small btn-delete"
                  title="Supprimer"
                >
                  🗑️
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="bookStore.pagination.hasMore" class="pagination">
        <button @click="loadMoreBooks" class="btn btn-secondary">
          Charger plus...
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useBookStore } from '@/stores/bookStore.js'

const bookStore = useBookStore()
const successMessage = ref('')
const searchQuery = ref('')

const newBook = ref({
  title: '',
  author: '',
  isbn: '',
  year: new Date().getFullYear(),
  stock: 1
})

/**
 * Charger les livres
 */
const loadBooks = async () => {
  try {
    await bookStore.fetchBooks()
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Charger plus de livres (pagination)
 */
const loadMoreBooks = async () => {
  try {
    await bookStore.fetchBooks({
      skip: bookStore.pagination.skip + bookStore.pagination.limit
    })
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Ajouter un livre
 */
const addBook = async () => {
  if (!newBook.value.title || !newBook.value.author || !newBook.value.isbn) {
    alert('Veuillez remplir tous les champs requis')
    return
  }

  try {
    await bookStore.addBook({
      title: newBook.value.title,
      author: newBook.value.author,
      isbn: newBook.value.isbn,
      year: newBook.value.year,
      stock: newBook.value.stock
    })

    successMessage.value = '✅ Livre ajouté avec succès!'
    setTimeout(() => {
      successMessage.value = ''
    }, 3000)

    newBook.value = {
      title: '',
      author: '',
      isbn: '',
      year: new Date().getFullYear(),
      stock: 1
    }

    await loadBooks()
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Rechercher des livres
 */
const search = async () => {
  if (!searchQuery.value.trim()) {
    await loadBooks()
    return
  }

  try {
    await bookStore.searchBooks({ search: searchQuery.value })
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Modifier un livre
 */
const editBook = (book) => {
  newBook.value = {
    title: book.title,
    author: book.author,
    isbn: book.isbn,
    year: book.year,
    stock: book.stock
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

/**
 * Supprimer un livre
 */
const deleteBook = async (id) => {
  if (confirm('Êtes-vous sûr de vouloir supprimer ce livre?')) {
    try {
      await bookStore.deleteBook(id)
      successMessage.value = '✅ Livre supprimé avec succès!'
      setTimeout(() => {
        successMessage.value = ''
      }, 3000)
    } catch (error) {
      console.error('Erreur:', error)
    }
  }
}

// Charger les livres au montage
onMounted(() => {
  loadBooks()
})
</script>

<style scoped>
.books-page {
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
.books-list {
  background: white;
  border-radius: 8px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

/* Form styles */
.book-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.input {
  padding: 0.75rem;
  border: 2px solid #e0e0e0;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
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

.btn-secondary:hover:not(:disabled) {
  background-color: #e0e0e0;
}

.btn-small {
  padding: 0.4rem 0.8rem;
  font-size: 0.9rem;
}

.btn-edit {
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
  padding: 1.5rem;
  margin-bottom: 2rem;
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.search-box {
  display: flex;
  gap: 0.5rem;
  flex: 1;
  min-width: 300px;
}

.search-box .input {
  flex: 1;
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

/* Table styles */
.table-responsive {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th {
  background-color: #f5f5f5;
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #333;
  border-bottom: 2px solid #e0e0e0;
}

.table td {
  padding: 1rem;
  border-bottom: 1px solid #e0e0e0;
}

.book-row:hover {
  background-color: #f9f9f9;
}

.title {
  font-weight: 500;
  color: #667eea;
}

.isbn {
  font-family: monospace;
  font-size: 0.9rem;
  color: #666;
}

.stock-ok {
  color: #2e7d32;
  font-weight: 600;
}

.stock-low {
  color: #f44336;
  font-weight: 600;
}

.actions {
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

/* Pagination */
.pagination {
  text-align: center;
  padding: 1rem;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }

  .controls {
    flex-direction: column;
  }

  .search-box {
    flex-direction: column;
  }

  .table {
    font-size: 0.9rem;
  }

  .table th,
  .table td {
    padding: 0.5rem;
  }

  h1 {
    font-size: 1.5rem;
  }
}
</style>
