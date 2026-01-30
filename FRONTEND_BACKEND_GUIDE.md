# Guide de Communication Frontend-Backend

## Architecture

```
┌─────────────────────┐
│   Frontend Vue.js    │
│   (Port 5173)        │
└──────────┬───────────┘
           │ HTTP/JSON
           │ (localhost:3000/api)
           ▼
┌─────────────────────┐
│  Backend Express    │
│   (Port 3000)       │
│   + MongoDB         │
└─────────────────────┘
```

## Configuration CORS

Le backend accepte les requêtes du frontend. Les en-têtes CORS sont configurés dans le middleware.

## Variables d'environnement

### Frontend (.env.development)
```
VITE_API_URL=http://localhost:3000/api
```

### Backend (.env - si besoin)
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/librairie-web
NODE_ENV=development
```

## Flux de communication

### 1. Charger les livres
```
Frontend (UI)
    ↓
bookStore.fetchBooks()
    ↓
apiGet('http://localhost:3000/api/books')
    ↓
GET /api/books
    ↓
Backend bookController.getAllBooks()
    ↓
bookService.getAllBooks()
    ↓
Database MongoDB
    ↓
Response: { success: true, data: [...], pagination: {...} }
    ↓
Update Pinia store
    ↓
UI Re-render
```

### 2. Ajouter un livre
```
Frontend (Formulaire)
    ↓
bookStore.addBook(data)
    ↓
apiPost('http://localhost:3000/api/books', data)
    ↓
POST /api/books
    ↓
Backend bookController.createBook()
    ↓
bookService.createBook()
    ↓
Database MongoDB (INSERT)
    ↓
Response: { success: true, data: {...} }
    ↓
Update store + UI
```

## Gestion des erreurs

### Erreurs de connexion
Si le backend n'est pas accessible:
```javascript
try {
  await bookStore.fetchBooks()
} catch (error) {
  console.log(error.message) // "Erreur de connexion au serveur"
}
```

### Erreurs du serveur (4xx, 5xx)
Le backend retourne une réponse JSON:
```json
{
  "success": false,
  "message": "Erreur description",
  "code": "ERROR_CODE"
}
```

Le service API lance une `APIError` avec le status et les données.

## Débogage

### 1. Vérifier la connexion
```bash
# Frontend
curl http://localhost:3000/health

# Devrait répondre:
# {"status":"ok","timestamp":"2026-01-30T..."}
```

### 2. Console du navigateur
```javascript
// F12 > Console
// Vérifier les erreurs CORS, 404, 500, etc.
```

### 3. DevTools Vue
```
Installer l'extension Vue DevTools pour inspecter:
- Les stores Pinia
- Les props et data des composants
- Les événements
```

### 4. Network tab
```
F12 > Network
- Voir les requêtes HTTP
- Vérifier les headers
- Inspecter la réponse JSON
```

## Checklist avant de lancer

### Backend
- [ ] MongoDB démarre: `mongod`
- [ ] Backend démarre: `npm run dev` (port 3000)
- [ ] Endpoint `/health` répond (test avec curl)
- [ ] Logs affichent "Connecté à MongoDB"

### Frontend
- [ ] `.env.development` configure `VITE_API_URL`
- [ ] Frontend démarre: `npm run dev` (port 5173)
- [ ] Composants importent correctement les stores
- [ ] Pas d'erreurs CORS dans la console

## Commandes utiles

```bash
# Terminal 1: Lancer MongoDB
mongod

# Terminal 2: Lancer le backend
cd /mnt/c/.../Projetiagen
npm run dev

# Terminal 3: Lancer le frontend
cd /mnt/c/.../Projetiagen/frontend/frontend
npm run dev
```

## Endpoints disponibles

### Books
- `GET /api/books` - Tous les livres
- `POST /api/books` - Créer un livre
- `POST /api/books/batch` - Importer plusieurs livres
- `GET /api/books/search?search=...` - Rechercher
- `GET /api/books/stats` - Statistiques
- `GET /api/books/:id` - Détails d'un livre
- `PUT /api/books/:id` - Modifier un livre
- `DELETE /api/books/:id` - Supprimer un livre

### Orders
- `GET /api/orders` - Toutes les commandes
- `POST /api/orders` - Créer une commande
- `GET /api/orders/stats` - Statistiques
- `GET /api/orders/:id` - Détails d'une commande
- `PUT /api/orders/:id/confirm` - Confirmer
- `PUT /api/orders/:id/cancel` - Annuler

### Events
- `GET /api/events` - Tous les événements
- `POST /api/events` - Créer un événement
- `GET /api/events/stats` - Statistiques
- `GET /api/events/open` - Événements ouverts
- `GET /api/events/:id` - Détails d'un événement
- `PUT /api/events/:id/close` - Fermer
- `DELETE /api/events/:id` - Supprimer

## Support

- **Erreur CORS**: Vérifier que le backend accepte les requêtes de localhost:5173
- **Erreur 404**: Vérifier l'URL et le port dans `.env.development`
- **Erreur de MongoDB**: Vérifier que MongoDB démarre correctement
- **Store non défini**: Vérifier que Pinia est installé et configuré
