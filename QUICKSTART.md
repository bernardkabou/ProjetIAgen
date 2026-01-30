# 🚀 Guide de Démarrage Rapide

## ⚡ Démarrage en 5 minutes

### Prérequis
- Node.js 16+
- MongoDB
- WSL (ou terminal bash/zsh)

### Étape 1: Lancer MongoDB
```bash
mongod
```

### Étape 2: Lancer le Backend (Terminal 2)
```bash
cd /mnt/c/Users/ndiay/OneDrive/Bureau/Cours/Projetiagen
npm install    # Si première fois
npm run dev
```

### Étape 3: Ajouter les données de démo (Terminal 3)
```bash
npm run seed
```

### Étape 4: Lancer le Frontend (Terminal 4)
```bash
cd /mnt/c/Users/ndiay/OneDrive/Bureau/Cours/Projetiagen/frontend/frontend
npm install    # Si première fois
npm run dev
```

### Étape 5: Ouvrir l'application
```
http://localhost:5173
```

---

## 📋 Checklist de vérification

- [ ] MongoDB tourne (affiche "Waiting for connections")
- [ ] Backend démarre sur le port 3000
- [ ] Frontend démarre sur le port 5173
- [ ] Pas d'erreurs CORS dans la console
- [ ] Les livres s'affichent sur http://localhost:5173

---

## 🎯 Que faire maintenant?

### Ajouter des livres
1. Allez à http://localhost:5173
2. Onglet "📚 Livres"
3. Remplissez le formulaire et cliquez "Ajouter le livre"

### Créer une commande
1. Onglet "🛒 Commandes"
2. Sélectionnez des livres
3. Réglez les quantités
4. Cliquez "Créer la commande"

### Créer un événement
1. Onglet "🎉 Événements"
2. Remplissez le formulaire
3. Cliquez "Créer l'événement"

---

## 🔧 Commandes utiles

### Backend
```bash
npm run dev         # Démarrage avec hot-reload
npm run start       # Démarrage classique
npm run seed        # Ajouter les données de démo
npm run test        # Lancer les tests
npm run lint        # Vérifier le code
```

### Frontend
```bash
npm run dev         # Démarrage avec hot-reload
npm run build       # Build production
npm run preview     # Prévisualiser la build
npm run lint        # Vérifier le code
npm run format      # Formater le code
```

---

## 🐛 Dépannage

### Erreur "EADDRINUSE" (Port 3000 déjà utilisé)
```bash
# Tuer le processus
lsof -i :3000
kill -9 PID
```

### Erreur "Failed to fetch"
- Vérifier que le backend démarre
- Vérifier que `.env.development` contient `VITE_API_URL=http://localhost:3000/api`
- Vérifier les logs CORS dans la console du navigateur

### MongoDB ne démarre pas
```bash
# Vérifier le statut
sudo service mongod status

# Relancer
sudo service mongod start
```

---

## 📖 Documentation complète

- [ARCHITECTURE.md](ARCHITECTURE.md) - Architecture technique
- [FRONTEND_BACKEND_GUIDE.md](FRONTEND_BACKEND_GUIDE.md) - Guide communication frontend-backend
- [PRODUCT.md](PRODUCT.md) - Spécifications produit
- [CONTRIBUTING.md](CONTRIBUTING.md) - Contribuer au projet

---

## 💡 Conseils pour développer

### Hot-reload
Utilisez toujours `npm run dev` pour le développement, les modifications du code seront rechargées automatiquement.

### DevTools
- **Frontend**: F12 > Vue DevTools (extension) pour inspecter les stores Pinia
- **Backend**: Vérifiez les logs dans le terminal

### API Testing
```bash
# Tester un endpoint
curl http://localhost:3000/health
curl http://localhost:3000/api/books
```

---

## 🎓 Architecture du projet

```
Projetiagen/
├── src/                    # Backend
│   ├── models/             # Modèles Mongoose
│   ├── controllers/        # Logique HTTP
│   ├── services/           # Logique métier
│   ├── routes/             # Endpoints
│   ├── utils/              # Utilitaires
│   ├── app.js              # Configuration Express
│   └── index.js            # Point d'entrée
├── config/                 # Configuration (DB, logs)
├── scripts/                # Scripts (seed.js)
├── tests/                  # Tests
├── frontend/frontend/      # Frontend Vue.js
│   ├── src/
│   │   ├── pages/          # Pages Vue
│   │   ├── components/     # Composants
│   │   ├── stores/         # Stores Pinia
│   │   ├── services/       # Service API
│   │   ├── config/         # Configuration
│   │   ├── App.vue         # App principal
│   │   └── main.js         # Point d'entrée
│   └── vite.config.js
└── package.json
```

---

## 🔐 Sécurité

⚠️ **En production:**
- Activer l'authentification JWT
- Valider toutes les entrées
- Limiter les CORS à des domaines spécifiques
- Chiffrer les données sensibles

---

## 📞 Support

Pour toute question ou problème:
1. Vérifiez les logs dans les terminaux
2. Consultez la documentation
3. Vérifiez la console du navigateur (F12)
