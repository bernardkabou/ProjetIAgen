# 📚 Librairie Web - Application Complète

Application web complète de gestion d'une librairie moderne avec:
- **Backend**: Node.js + Express + MongoDB
- **Frontend**: Vue.js + Vite + Pinia

> ⚡ **Démarrage rapide**: Voir [QUICKSTART.md](QUICKSTART.md)

## 🎯 Fonctionnalités

### 📚 Gestion des Livres
- ✅ Import massif de livres (batch)
- ✅ Consultation du stock
- ✅ Recherche multi-critères (titre, auteur, ISBN, année)
- ✅ Gestion du stock avec décrémentation automatique

### 🛒 Gestion des Commandes
- ✅ Création de commandes avec vérification du stock
- ✅ Suivi du statut (pending → confirmed → shipped → delivered)
- ✅ Annulation avec restauration du stock
- ✅ Historique complet des commandes

### 🎉 Gestion des Événements
- ✅ Création d'événements (lectures, rencontres d'auteurs, etc.)
- ✅ Ouverture/fermeture des événements
- ✅ Recherche textuelle
- ✅ Gestion des statuts

### 🖥️ Interface Web
- ✅ Frontend Vue.js moderne et responsive
- ✅ Gestion d'état avec Pinia
- ✅ Communication en temps réel avec le backend
- ✅ Design intuitif et agréable

---

## 🏗️ Architecture

```
Frontend (Vue.js + Vite)       Backend (Express)          Database (MongoDB)
├── Pages                      ├── Controllers             ├── Books
│   ├── BooksPage              ├── Services                ├── Orders
│   ├── OrdersPage             ├── Routes                  └── Events
│   └── EventsPage             └── Models
└── Stores (Pinia)
    ├── bookStore
    ├── orderStore
    └── eventStore
```

---

## ⚡ Démarrage Rapide

### 5 minutes pour avoir l'app en marche!

```bash
# Terminal 1: MongoDB
mongod

# Terminal 2: Backend
cd /mnt/c/Users/ndiay/OneDrive/Bureau/Cours/Projetiagen
npm install
npm run seed   # Ajouter les données de démo
npm run dev    # Démarrer le backend

# Terminal 3: Frontend
cd /mnt/c/Users/ndiay/OneDrive/Bureau/Cours/Projetiagen/frontend/frontend
npm install
npm run dev    # Démarrer le frontend

# Ouvrir: http://localhost:5173
```

**Pour plus de détails**: [QUICKSTART.md](QUICKSTART.md)

---

## 📦 Installation Complète

### Prérequis

- **Node.js** v16+ (recommandé: 18+)
- **npm** v8+
- **MongoDB** v5+ (local ou Atlas)

### Étapes d'installation

#### 1. Accéder au projet

```bash
cd Projetiagen
```

#### 2. Installer les dépendances

```bash
# Backend
npm install

# Frontend
cd frontend/frontend
npm install
cd ../..
```

#### 3. Configurer les variables d'environnement

```bash
# Copier le fichier d'exemple
cp .env.example .env

# Éditer .env avec vos paramètres
# NODE_ENV=development
# PORT=3000
# MONGODB_URI=mongodb://localhost:27017/librairie-web
# LOG_LEVEL=info
```

#### 4. Vérifier MongoDB

```bash
# Option A: MongoDB local
mongod --version

# Option B: MongoDB Atlas
# Remplacer MONGODB_URI dans .env par votre connection string
# mongodb+srv://username:password@cluster.mongodb.net/librairie-web
```

---

## 🏃 Lancement

### Mode Développement (avec auto-reload)

```bash
npm run dev
```

L'API sera accessible à: **http://localhost:3000**

### Mode Production

```bash
npm start
```

### Vérifier que le serveur fonctionne

```bash
# Dans une autre terminal
curl http://localhost:3000/health
```

Réponse attendue:
```json
{
  "status": "ok",
  "timestamp": "2026-01-28T10:30:00.000Z"
}
```

---

## 📚 Documentation

### Pour bien commencer
- **[QUICKSTART.md](QUICKSTART.md)** - ⚡ Démarrage en 5 minutes
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - ✨ Résumé complet du projet
- **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** - 📂 Structure et organisation

### Pour développer
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - 🏗️ Architecture technique
- **[FRONTEND_BACKEND_GUIDE.md](FRONTEND_BACKEND_GUIDE.md)** - 🔄 Communication F-B
- **[frontend/frontend/README_FRONTEND.md](frontend/frontend/README_FRONTEND.md)** - 🖥️ Frontend Vue.js

### Pour contribuer
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - 🤝 Normes du projet
- **[PRODUCT.md](PRODUCT.md)** - 📋 Spécifications

----

## 🧪 Tests

### Lancer tous les tests

```bash
npm test
```

### Mode watch (re-lancer à chaque modification)

```bash
npm run test:watch
```

### Avec rapport de couverture

```bash
npm test -- --coverage
```

### Tests spécifiques

```bash
# Tester uniquement BookService
npm test bookService.test.js

# Tester OrderService
npm test orderService.test.js

# Tester EventService
npm test eventService.test.js
```

---

## 📡 API Endpoints

### 📚 Livres

#### POST /api/books/batch
Importer plusieurs livres

```bash
curl -X POST http://localhost:3000/api/books/batch \
  -H "Content-Type: application/json" \
  -d '{
    "books": [
      {
        "title": "Le Seigneur des Anneaux",
        "author": "J.R.R. Tolkien",
        "isbn": "9780544003415",
        "year": 1954,
        "stock": 5
      }
    ]
  }'
```

#### GET /api/books
Lister tous les livres en stock

```bash
curl "http://localhost:3000/api/books?limit=10&skip=0&sort=title"
```

#### GET /api/books/search
Rechercher des livres

```bash
curl "http://localhost:3000/api/books/search?search=Tolkien&minStock=1"
curl "http://localhost:3000/api/books/search?author=Orwell&yearMin=1940&yearMax=1960"
```

#### GET /api/books/:id
Détails d'un livre

```bash
curl "http://localhost:3000/api/books/507f1f77bcf86cd799439011"
```

#### GET /api/books/stats
Statistiques des livres

```bash
curl "http://localhost:3000/api/books/stats"
```

---

### 🛒 Commandes

#### POST /api/orders
Créer une commande

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "bookId": "507f1f77bcf86cd799439011",
        "quantity": 2
      },
      {
        "bookId": "507f1f77bcf86cd799439012",
        "quantity": 1
      }
    ]
  }'
```

#### GET /api/orders
Lister toutes les commandes

```bash
curl "http://localhost:3000/api/orders?status=pending&limit=10"
```

#### GET /api/orders/:id
Détails d'une commande

```bash
curl "http://localhost:3000/api/orders/607f1f77bcf86cd799439011"
```

#### PUT /api/orders/:id/confirm
Confirmer une commande

```bash
curl -X PUT http://localhost:3000/api/orders/607f1f77bcf86cd799439011/confirm
```

#### PUT /api/orders/:id/cancel
Annuler une commande

```bash
curl -X PUT http://localhost:3000/api/orders/607f1f77bcf86cd799439011/cancel
```

#### GET /api/orders/stats
Statistiques des commandes

```bash
curl "http://localhost:3000/api/orders/stats"
```

---

### 🎉 Événements

#### POST /api/events
Créer un événement

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rencontre auteur - Tolkien",
    "date": "2026-03-15T14:00:00Z",
    "description": "Rencontre avec un spécialiste de Tolkien"
  }'
```

#### GET /api/events
Lister tous les événements

```bash
curl "http://localhost:3000/api/events?status=open&limit=10"
```

#### GET /api/events/open
Lister les événements ouverts

```bash
curl "http://localhost:3000/api/events/open"
```

#### GET /api/events/:id
Détails d'un événement

```bash
curl "http://localhost:3000/api/events/507f1f77bcf86cd799439011"
```

#### POST /api/events/:id/close
Fermer un événement

```bash
curl -X POST http://localhost:3000/api/events/507f1f77bcf86cd799439011/close
```

#### PUT /api/events/:id
Modifier un événement

```bash
curl -X PUT http://localhost:3000/api/events/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nouveau nom",
    "date": "2026-04-15T14:00:00Z"
  }'
```

#### GET /api/events/stats
Statistiques des événements

```bash
curl "http://localhost:3000/api/events/stats"
```

---

## 📂 Structure du Projet

```
.
├── src/
│   ├── index.js                 # Point d'entrée
│   ├── app.js                   # Configuration Express
│   ├── models/
│   │   ├── Book.js              # Schéma Mongoose: Livre
│   │   ├── Order.js             # Schéma Mongoose: Commande
│   │   └── Event.js             # Schéma Mongoose: Événement
│   ├── services/
│   │   ├── bookService.js       # Logique métier: livres
│   │   ├── orderService.js      # Logique métier: commandes
│   │   └── eventService.js      # Logique métier: événements
│   ├── controllers/
│   │   ├── bookController.js    # Gestion HTTP: livres
│   │   ├── orderController.js   # Gestion HTTP: commandes
│   │   └── eventController.js   # Gestion HTTP: événements
│   ├── routes/
│   │   ├── bookRoutes.js        # Routes /api/books
│   │   ├── orderRoutes.js       # Routes /api/orders
│   │   └── eventRoutes.js       # Routes /api/events
│   └── utils/
│       ├── logger.js            # Logging
│       ├── validators.js        # Validations
│       └── responses.js         # Format réponses
├── config/
│   ├── config.js                # Configuration app
│   └── database.js              # Connexion MongoDB
├── tests/
│   ├── services/
│   │   ├── bookService.test.js
│   │   ├── orderService.test.js
│   │   └── eventService.test.js
│   └── README.md
├── .env.example                 # Variables d'environnement (exemple)
├── jest.config.js               # Configuration Jest
├── package.json
└── README.md
```

---

## 🏗️ Architecture

L'application suit une **architecture en couches**:

```
Request HTTP
    ↓
Routes (Express)
    ↓
Controllers (Validation + Appel service)
    ↓
Services (Logique métier)
    ↓
Models (Accès base de données)
    ↓
MongoDB
    ↓
Response JSON
```

### Séparation des responsabilités

- **Routes**: Routage uniquement
- **Controllers**: Validation + appel service
- **Services**: Logique métier isolée
- **Models**: Accès données et schémas

---

## 🔧 Configuration

### Variables d'environnement (.env)

```env
# Node
NODE_ENV=development        # development | production
PORT=3000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/librairie-web

# Logging
LOG_LEVEL=info              # error | warn | info | debug
```

### Fichier .env.example

Utilisé comme template. **Ne pas commit le .env réel**.

```bash
git ignore:
.env
node_modules/
```

---

## 📊 Base de Données

### Collections MongoDB

#### Books
```javascript
{
  _id: ObjectId,
  title: String,          // requis
  author: String,         // requis
  isbn: String,          // requis, unique
  year: Number,          // requis
  stock: Number,         // requis, ≥ 0
  createdAt: Date,
  updatedAt: Date
}
```

#### Orders
```javascript
{
  _id: ObjectId,
  items: [
    {
      bookId: ObjectId,   // ref Book
      quantity: Number
    }
  ],
  date: Date,
  status: String,        // pending|confirmed|shipped|delivered|cancelled
  createdAt: Date,
  updatedAt: Date
}
```

#### Events
```javascript
{
  _id: ObjectId,
  name: String,          // requis
  date: Date,           // requis
  description: String,   // optionnel
  status: String,       // open|closed
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🐛 Dépannage

### MongoDB ne se connecte pas

```bash
# Vérifier que MongoDB fonctionne
mongosh

# Vérifier MONGODB_URI dans .env
# Local: mongodb://localhost:27017/librairie-web
# Atlas: mongodb+srv://user:pass@cluster.mongodb.net/db
```

### Port 3000 déjà utilisé

```bash
# Changer le port dans .env
PORT=3001

# Ou tuer le processus
npx kill-port 3000
```

### Tests échouent

```bash
# Nettoyer et réinstaller
rm -rf node_modules package-lock.json
npm install
npm test
```

---

## 📝 Bonnes Pratiques

### Code Style
- ESLint Standard
- Pas de `var` → `const`/`let`
- Noms explicites

```bash
npm run lint
```

### Commits Git
```bash
git commit -m "feat: ajout recherche multi-critères"
git commit -m "fix: correction décrémentation stock"
git commit -m "refactor: extraction logique commande"
```

### Tests
Toujours tester:
- **Happy path** ✅
- **Erreurs** ❌
- **Edge cases** 🔲

---

## 📚 Documentation Complète

- **Architecture**: Voir [ARCHITECTURE.md](./ARCHITECTURE.md)
- **Produit**: Voir [PRODUCT.md](./PRODUCT.md)
- **Contribution**: Voir [CONTRIBUTING.md](./CONTRIBUTING.md)
- **Tests**: Voir [tests/README.md](./tests/README.md)

---

## 🤝 Contribution

Les contributions sont bienvenues! Suivez [CONTRIBUTING.md](./CONTRIBUTING.md) pour:
- Les conventions de code
- La structure des commits
- Les approches de testing

---

## 📋 Checklist Développement

- [ ] Installation npm complétée
- [ ] MongoDB configuré et accessible
- [ ] Variables .env configurées
- [ ] Tests en vert: `npm test`
- [ ] Serveur démarre: `npm run dev`
- [ ] Endpoints testés avec curl
- [ ] Pas d'erreurs linter: `npm run lint`

---

## 📞 Support

En cas de question:
1. Vérifier les logs: `LOG_LEVEL=debug npm run dev`
2. Consulter les tests pour des exemples
3. Vérifier la documentation des APIs

---

## 📄 Licence

MIT

---

## 🎓 Pour les Étudiants

Ce projet est structuré pour:
- ✅ Apprendre Node.js + Express
- ✅ Maîtriser MongoDB + Mongoose
- ✅ Pratiquer une architecture propre
- ✅ Écrire des tests unitaires
- ✅ Suivre les bonnes pratiques

Bon développement! 🚀
