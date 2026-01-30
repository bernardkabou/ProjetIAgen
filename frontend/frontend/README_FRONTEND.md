# Frontend Vue.js - Librairie Web

Frontend Vue.js pour communiquer avec l'API backend.

## Installation

```bash
cd frontend/frontend
npm install
```

## Démarrage en développement

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## Configuration de l'API

L'URL de l'API backend est configurée via des variables d'environnement:

- **`.env.development`**: `VITE_API_URL=http://localhost:3000/api`
- **`.env.production`**: `VITE_API_URL=https://api.example.com/api`

## Structure du Frontend

```
src/
├── components/        # Composants Vue
│   └── BooksView.vue  # Exemple de composant
├── config/
│   └── api.js        # Configuration des endpoints API
├── services/
│   └── apiService.js # Service générique pour les appels HTTP
├── stores/           # Stores Pinia (gestion d'état)
│   ├── bookStore.js
│   ├── orderStore.js
│   └── eventStore.js
├── App.vue
└── main.js
```

## Utilisation dans les composants

### 1. Importer le store
```javascript
import { useBookStore } from '@/stores/bookStore.js'

const bookStore = useBookStore()
```

### 2. Utiliser les actions
```javascript
// Charger les livres
await bookStore.fetchBooks()

// Ajouter un livre
await bookStore.addBook({
  title: 'Mon livre',
  author: 'Auteur',
  isbn: '1234567890',
  year: 2024,
  stock: 5
})

// Ajouter plusieurs livres
await bookStore.addBooksBatch([
  { title: 'Livre 1', author: 'Auteur 1', isbn: '123', year: 2024, stock: 1 },
  { title: 'Livre 2', author: 'Auteur 2', isbn: '456', year: 2024, stock: 2 }
])

// Rechercher des livres
await bookStore.searchBooks({ search: 'Tolkien' })

// Mettre à jour un livre
await bookStore.updateBook(bookId, { stock: 10 })

// Supprimer un livre
await bookStore.deleteBook(bookId)

// Obtenir les stats
const stats = await bookStore.getStats()
```

### 3. Utiliser les états dans le template
```vue
<template>
  <!-- Afficher le loading -->
  <div v-if="bookStore.loading">Chargement...</div>

  <!-- Afficher les erreurs -->
  <div v-if="bookStore.error" class="error">{{ bookStore.error }}</div>

  <!-- Afficher les données -->
  <ul>
    <li v-for="book in bookStore.books" :key="book._id">
      {{ book.title }} - {{ book.author }}
    </li>
  </ul>

  <!-- Afficher le nombre total de livres -->
  <p>Total: {{ bookStore.totalBooks }}</p>
</template>
```

## Stores disponibles

### useBookStore
Gestion des livres

**Méthodes:**
- `fetchBooks(options)` - Charger tous les livres
- `searchBooks(query)` - Rechercher des livres
- `getBook(id)` - Récupérer un livre
- `addBook(data)` - Ajouter un livre
- `addBooksBatch(array)` - Ajouter plusieurs livres
- `updateBook(id, data)` - Mettre à jour un livre
- `deleteBook(id)` - Supprimer un livre
- `getStats()` - Obtenir les statistiques

### useOrderStore
Gestion des commandes

**Méthodes:**
- `fetchOrders(options)` - Charger toutes les commandes
- `createOrder(items)` - Créer une commande
- `getOrder(id)` - Récupérer une commande
- `confirmOrder(id)` - Confirmer une commande
- `cancelOrder(id)` - Annuler une commande
- `getStats()` - Obtenir les statistiques

### useEventStore
Gestion des événements

**Méthodes:**
- `fetchEvents(options)` - Charger tous les événements
- `fetchOpenEvents(options)` - Charger les événements ouverts
- `createEvent(data)` - Créer un événement
- `getEvent(id)` - Récupérer un événement
- `closeEvent(id)` - Fermer un événement
- `deleteEvent(id)` - Supprimer un événement
- `getStats()` - Obtenir les statistiques

## Service API générique

Pour faire des appels API personnalisés:

```javascript
import { apiGet, apiPost, apiPut, apiDelete, APIError } from '@/services/apiService.js'

// GET
const data = await apiGet('http://localhost:3000/api/books')

// POST
const newBook = await apiPost('http://localhost:3000/api/books', {
  title: 'Mon livre',
  author: 'Auteur'
})

// PUT
const updated = await apiPut('http://localhost:3000/api/books/123', {
  stock: 10
})

// DELETE
await apiDelete('http://localhost:3000/api/books/123')

// Gestion des erreurs
try {
  await apiGet('/api/books')
} catch (error) {
  if (error instanceof APIError) {
    console.log(error.status) // Code HTTP
    console.log(error.data)   // Réponse du serveur
  }
}
```

## Build production

```bash
npm run build
```

Les fichiers seront générés dans le dossier `dist/`.

## Linting et formatage

```bash
npm run lint          # Lint avec eslint et oxlint
npm run format        # Formater avec prettier
```
