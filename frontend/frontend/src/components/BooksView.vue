<template>
  <div class="books-container">
    <h1>Gestion des Livres</h1>

    <!-- Loader -->
    <div v-if="bookStore.loading" class="loading">
      Chargement...
    </div>

    <!-- Message d'erreur -->
    <div v-if="bookStore.error" class="error">
      {{ bookStore.error }}
    </div>

    <!-- Bouton pour charger les livres -->
    <button @click="loadBooks" class="btn-primary">
      Charger les livres
    </button>

    <!-- Ajouter un livre -->
    <div class="add-book-form">
      <h3>Ajouter un livre</h3>
      <input v-model="newBook.title" placeholder="Titre" />
      <input v-model="newBook.author" placeholder="Auteur" />
      <input v-model="newBook.isbn" placeholder="ISBN" />
      <input v-model.number="newBook.year" type="number" placeholder="Année" />
      <input v-model.number="newBook.stock" type="number" placeholder="Stock" />
      <button @click="addBook" class="btn-primary">Ajouter</button>
    </div>

    <!-- Liste des livres -->
    <div v-if="bookStore.books.length > 0" class="books-list">
      <h3>Livres ({{ bookStore.totalBooks }})</h3>
      <table>
        <thead>
          <tr>
            <th>Titre</th>
            <th>Auteur</th>
            <th>ISBN</th>
            <th>Année</th>
            <th>Stock</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="book in bookStore.books" :key="book._id">
            <td>{{ book.title }}</td>
            <td>{{ book.author }}</td>
            <td>{{ book.isbn }}</td>
            <td>{{ book.year }}</td>
            <td>{{ book.stock }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else class="empty">
      Aucun livre trouvé
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useBookStore } from '@/stores/bookStore.js'

const bookStore = useBookStore()

const newBook = ref({
  title: '',
  author: '',
  isbn: '',
  year: new Date().getFullYear(),
  stock: 1
})

/**
 * Charger tous les livres
 */
const loadBooks = async () => {
  try {
    await bookStore.fetchBooks()
  } catch (error) {
    console.error('Erreur:', error)
  }
}

/**
 * Ajouter un livre
 */
const addBook = async () => {
  if (!newBook.value.title || !newBook.value.author) {
    alert('Veuillez remplir tous les champs')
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

    // Réinitialiser le formulaire
    newBook.value = {
      title: '',
      author: '',
      isbn: '',
      year: new Date().getFullYear(),
      stock: 1
    }

    // Recharger les livres
    await loadBooks()
  } catch (error) {
    console.error('Erreur:', error)
  }
}

// Charger les livres au montage du composant
onMounted(() => {
  loadBooks()
})
</script>

<style scoped>
.books-container {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

h1 {
  color: #333;
  margin-bottom: 20px;
}

.loading {
  padding: 10px;
  background-color: #e3f2fd;
  color: #1976d2;
  border-radius: 4px;
  margin-bottom: 20px;
}

.error {
  padding: 10px;
  background-color: #ffebee;
  color: #c62828;
  border-radius: 4px;
  margin-bottom: 20px;
}

.btn-primary {
  background-color: #1976d2;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  margin-bottom: 20px;
}

.btn-primary:hover {
  background-color: #1565c0;
}

.add-book-form {
  background-color: #f5f5f5;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.add-book-form h3 {
  margin-top: 0;
}

.add-book-form input {
  display: block;
  width: 100%;
  margin-bottom: 10px;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
}

.add-book-form button {
  width: 100%;
}

.books-list table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
}

.books-list th,
.books-list td {
  padding: 10px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

.books-list th {
  background-color: #f5f5f5;
  font-weight: bold;
}

.empty {
  padding: 20px;
  text-align: center;
  color: #999;
  background-color: #f5f5f5;
  border-radius: 4px;
}
</style>
