/**
 * Tests - Documentation
 *
 * Structure des tests et approche de testing
 */

# Tests Jest pour l'API Librairie

## Structure

```
tests/
├── services/
│   ├── bookService.test.js      (5 suites, 16+ tests)
│   ├── orderService.test.js     (8 suites, 22+ tests)
│   └── eventService.test.js     (8 suites, 24+ tests)
└── README.md
```

## Approche de Testing

### Services (Logique Métier)

Les tests des services mockent **complètement** les appels MongoDB:

```javascript
// Mock du modèle
jest.mock('../../src/models/Book.js')

// Mock des méthodes
Book.findById = jest.fn().mockResolvedValue(mockBook)
Book.find = jest.fn().mockReturnValue(mockQuery)
```

### Principes

1. **Isolation** - Chaque test est indépendant
2. **Mocking** - Pas d'appels réels à MongoDB
3. **Couverture** - Happy path + erreurs + edge cases
4. **Documentation** - JSDoc pour chaque test

## Exécution

```bash
# Lancer tous les tests
npm test

# Mode watch
npm run test:watch

# Avec coverage
npm test -- --coverage

# Un fichier spécifique
npm test bookService.test.js
```

## BookService Tests

### addBooksBatch
- ✅ Ajouter plusieurs livres avec succès
- ✅ Rejette si paramètre invalide (pas array)
- ✅ Rejette si tableau vide
- ✅ Gère les doublons d'ISBN
- ✅ Gère les champs manquants

### getAllBooksInStock
- ✅ Récupère avec pagination
- ✅ Respecte les limites (cap à 1000)
- ✅ Gère skip négatif

### searchBooks
- ✅ Recherche textuelle
- ✅ Recherche par auteur (case-insensitive)
- ✅ Filtre par plage d'années
- ✅ Filtre par stock minimum
- ✅ Pagination correcte

### getBookById / getBookByISBN
- ✅ Récupère le livre
- ✅ Lance erreur si non trouvé

### getBookStats
- ✅ Retourne les statistiques
- ✅ Gère le cas sans livres

## OrderService Tests

### checkStock
- ✅ Retourne available=true si stock OK
- ✅ Retourne available=false si stock insuffisant
- ✅ Rejette si paramètre invalide
- ✅ Gère les livres introuvables
- ✅ Valide les quantités
- ✅ Vérifie plusieurs articles

### createOrder
- ✅ Crée une commande avec succès
- ✅ Rejette si stock insuffisant

### updateStockAfterOrder
- ✅ Décrémente le stock
- ✅ Rejette si commande introuvable
- ✅ Rejette si statut invalide

### getOrders
- ✅ Liste avec pagination
- ✅ Filtre par statut

### confirmOrder / cancelOrder
- ✅ Confirme et décrémente
- ✅ Annule et restaure stock

### getOrderStats
- ✅ Retourne les statistiques par statut

## EventService Tests

### createEvent
- ✅ Crée un événement
- ✅ Rejette si nom vide
- ✅ Rejette si date manquante
- ✅ Rejette si date dans le passé
- ✅ Rejette si format date invalide
- ✅ Trimme les espaces du nom

### closeEvent
- ✅ Ferme un événement
- ✅ Rejette si introuvable
- ✅ Rejette si déjà fermé

### getEventById / getOpenEvents / getClosedEvents
- ✅ Récupère avec filtres
- ✅ Gère la pagination
- ✅ Rejette si introuvable

### searchEvents
- ✅ Recherche textuelle
- ✅ Rejette si texte vide

### updateEvent
- ✅ Modifie si ouvert
- ✅ Rejette si fermé
- ✅ Valide la date

### deleteEvent
- ✅ Supprime l'événement
- ✅ Rejette si introuvable

### getEventStats
- ✅ Retourne les statistiques

## Mocking Best Practices

### Modèles Mongoose

```javascript
// Mock la classe entière
jest.mock('../../src/models/Book.js')

// Mock les méthodes statiques
Book.findById = jest.fn().mockResolvedValue(mockBook)

// Mock les méthodes d'instance
const mockBook = {
  save: jest.fn().mockResolvedValue({})
}
```

### Requêtes Mongoose

```javascript
// Mock la chaîne de requête
const mockQuery = {
  limit: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  sort: jest.fn().mockResolvedValue(results)
}

Book.find = jest.fn().mockReturnValue(mockQuery)
```

### Nettoyage

```javascript
beforeEach(() => {
  jest.clearAllMocks()
})
```

## Couverture de Code

Cibles de couverture:

- **Services**: 90%+ (logique métier critique)
- **Controllers**: 80%+ (formatage HTTP)
- **Models**: 70%+ (schémas Mongoose)
- **Routes**: 60%+ (routage)

```bash
# Générer un rapport de coverage
npm test -- --coverage --collectCoverageFrom="src/**/*.js"
```

## Considérations

1. **Pas d'appels réels à MongoDB** - Utiliser Jest mocks
2. **Pas d'appels réels à Express** - Tester les services séparément
3. **Tester les happy paths ET les erreurs**
4. **Tester les validations**
5. **Tester les edge cases** (vides, null, limites)

## Prochaines étapes

- [ ] Tests des controllers
- [ ] Tests d'intégration avec base de données test
- [ ] Tests d'end-to-end avec supertest
- [ ] Augmenter la couverture à 90%
