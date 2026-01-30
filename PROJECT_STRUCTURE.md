# 📂 Structure du Projet Librairie Web

## Vue d'ensemble

```
Projetiagen/
├── 📁 src/                          # Backend Node.js
│   ├── 📁 models/                   # Modèles Mongoose
│   │   ├── Book.js                  # Schéma des livres
│   │   ├── Order.js                 # Schéma des commandes
│   │   └── Event.js                 # Schéma des événements
│   │
│   ├── 📁 controllers/              # Logique HTTP
│   │   ├── bookController.js        # Endpoints /api/books
│   │   ├── orderController.js       # Endpoints /api/orders
│   │   └── eventController.js       # Endpoints /api/events
│   │
│   ├── 📁 services/                 # Logique métier
│   │   ├── bookService.js           # Services livres
│   │   ├── orderService.js          # Services commandes
│   │   └── eventService.js          # Services événements
│   │
│   ├── 📁 routes/                   # Définition des routes
│   │   ├── bookRoutes.js            # Routes /api/books
│   │   ├── orderRoutes.js           # Routes /api/orders
│   │   └── eventRoutes.js           # Routes /api/events
│   │
│   ├── 📁 utils/                    # Utilitaires
│   │   ├── logger.js                # Logging
│   │   ├── responses.js             # Format de réponse
│   │   └── validators.js            # Validations
│   │
│   ├── app.js                       # Configuration Express
│   └── index.js                     # Point d'entrée backend
│
├── 📁 config/                       # Configuration
│   ├── config.js                    # Variables d'env
│   └── database.js                  # Connexion MongoDB
│
├── 📁 scripts/                      # Scripts utilitaires
│   └── seed.js                      # Import données de démo
│
├── 📁 tests/                        # Tests
│   └── 📁 services/
│       ├── bookService.test.js
│       ├── orderService.test.js
│       └── eventService.test.js
│
├── 📁 frontend/frontend/            # Frontend Vue.js
│   ├── 📁 src/
│   │   ├── 📁 pages/                # Pages Vue
│   │   │   ├── BooksPage.vue        # Page gestion livres
│   │   │   ├── OrdersPage.vue       # Page gestion commandes
│   │   │   └── EventsPage.vue       # Page gestion événements
│   │   │
│   │   ├── 📁 components/           # Composants réutilisables
│   │   │   └── BooksView.vue        # Exemple de composant
│   │   │
│   │   ├── 📁 stores/               # Stores Pinia
│   │   │   ├── bookStore.js         # État & logique livres
│   │   │   ├── orderStore.js        # État & logique commandes
│   │   │   ├── eventStore.js        # État & logique événements
│   │   │   └── counter.js           # Store d'exemple
│   │   │
│   │   ├── 📁 services/             # Services API
│   │   │   └── apiService.js        # Requêtes HTTP génériques
│   │   │
│   │   ├── 📁 config/               # Configuration
│   │   │   └── api.js               # Endpoints API
│   │   │
│   │   ├── 📁 router/               # Vue Router
│   │   │   └── index.js             # Routes frontend
│   │   │
│   │   ├── App.vue                  # Composant racine
│   │   ├── main.js                  # Point d'entrée frontend
│   │   ├── style.css                # Styles globaux
│   │   └── index.html               # HTML principal
│   │
│   ├── .env.development             # Variables dev
│   ├── .env.production              # Variables production
│   ├── vite.config.js               # Configuration Vite
│   ├── package.json                 # Dépendances frontend
│   └── README_FRONTEND.md           # Doc frontend
│
├── 📄 package.json                  # Dépendances backend
├── 📄 README.md                     # Documentation principale
├── 📄 QUICKSTART.md                 # Guide démarrage rapide
├── 📄 ARCHITECTURE.md               # Architecture technique
├── 📄 FRONTEND_BACKEND_GUIDE.md     # Communication F-B
├── 📄 PRODUCT.md                    # Spécifications produit
├── 📄 CONTRIBUTING.md               # Guide contribution
├── 📄 jest.config.js                # Configuration Jest
└── 📄 .gitignore                    # Fichiers ignorés
```

---

## 🔄 Flux de Communication

### Frontend → Backend

```
Vue Component
    ↓
useStore() (Pinia)
    ↓
store.action() (e.g., fetchBooks)
    ↓
apiService (GET/POST/PUT/DELETE)
    ↓
Backend Express
    ↓
Controller → Service → Model → MongoDB
    ↓
Response JSON
    ↓
Store updated
    ↓
Vue Component re-rendered
```

---

## 📝 Conventions de Nommage

### Fichiers
- **Models**: `NomSingulier.js` (Book.js, Order.js)
- **Controllers**: `nomPlurielController.js` (bookController.js)
- **Services**: `nomPlurielService.js` (bookService.js)
- **Routes**: `nomPlurielRoutes.js` (bookRoutes.js)
- **Stores**: `nomStore.js` (bookStore.js)
- **Pages Vue**: `NomPagePage.vue` (BooksPage.vue)

### Variables
- **Constantes**: `UPPER_CASE` (API_BASE_URL)
- **Fonctions**: `camelCase` (fetchBooks)
- **Classes**: `PascalCase` (APIError)
- **Stores Pinia**: `useNomStore` (useBookStore)

---

## 🚀 Lancement depuis la racine

```bash
# Terminal 1: Database
mongod

# Terminal 2: Backend (depuis racine)
npm install
npm run seed        # Données démo
npm run dev         # Port 3000

# Terminal 3: Frontend (depuis frontend/frontend)
cd frontend/frontend
npm install
npm run dev         # Port 5173
```

---

## 📚 Points d'entrée

| Service | Port | URL | Point d'entrée |
|---------|------|-----|---|
| MongoDB | 27017 | mongodb://localhost:27017 | Local DB |
| Backend | 3000 | http://localhost:3000 | src/index.js |
| Frontend | 5173 | http://localhost:5173 | frontend/frontend/src/main.js |

---

## 🔗 Endpoints API Principaux

### Books
- `POST /api/books` - Créer un livre
- `GET /api/books` - Lister les livres
- `GET /api/books/search` - Rechercher
- `DELETE /api/books/:id` - Supprimer

### Orders
- `POST /api/orders` - Créer une commande
- `GET /api/orders` - Lister les commandes
- `PUT /api/orders/:id/confirm` - Confirmer
- `PUT /api/orders/:id/cancel` - Annuler

### Events
- `POST /api/events` - Créer un événement
- `GET /api/events` - Lister les événements
- `GET /api/events/open` - Événements ouverts
- `PUT /api/events/:id/close` - Fermer

---

## 💾 Modèles de données

### Book
```javascript
{
  _id: ObjectId,
  title: String,
  author: String,
  isbn: String (unique),
  year: Number,
  stock: Number,
  createdAt: Date
}
```

### Order
```javascript
{
  _id: ObjectId,
  items: [{
    bookId: ObjectId,
    quantity: Number
  }],
  date: Date,
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled',
  createdAt: Date
}
```

### Event
```javascript
{
  _id: ObjectId,
  name: String,
  date: Date,
  description: String,
  status: 'open' | 'closed',
  createdAt: Date
}
```

---

## 🔒 Sécurité

- ✅ Validation des données avec Mongoose
- ✅ Middleware CORS configuré
- ✅ Gestion des erreurs robuste
- ⚠️ À améliorer en production:
  - Ajouter JWT pour authentification
  - Limiter le CORS aux domaines autorisés
  - Ajouter rate limiting
  - Valider toutes les entrées utilisateur

---

## 📖 Documentation supplémentaire

- [QUICKSTART.md](QUICKSTART.md) - Démarrage rapide
- [ARCHITECTURE.md](ARCHITECTURE.md) - Détails architecture
- [FRONTEND_BACKEND_GUIDE.md](FRONTEND_BACKEND_GUIDE.md) - Communication
- [README_FRONTEND.md](frontend/frontend/README_FRONTEND.md) - Frontend Vue.js
