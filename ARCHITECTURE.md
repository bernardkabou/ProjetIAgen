# ARCHITECTURE.md – Architecture du projet Librairie Web

## 🏛️ Architecture générale
L’application repose sur une architecture **client → API REST → services → base de données**.

---

## 🧱 Technologies choisies

### Backend
- **Node.js + Express**
  - Simple, rapide à mettre en place
  - Parfait pour une API REST
  - Large écosystème

### Base de données
- **MongoDB**
  - Flexible pour des recherches multi-critères
  - Parfait pour des structures simples comme livres, commandes, événements
  - Très adapté aux prototypes et projets pédagogiques

### Frontend (optionnel)
- HTML/CSS/JS ou React si besoin
- Le TP ne l’impose pas, donc minimalisme possible

---

## 📂 Structure des dossiers
/src /models        → schémas Mongoose /controllers   → logique HTTP /services      → logique métier /routes        → endpoints Express /utils         → helpers

---

## 🧠 Design principles
- **Séparation des responsabilités**
- **Services métier isolés**
- **Routes légères**
- **Modèles simples et cohérents**
- **Validation des données côté API**

---

## 🗃️ Modèles de données

### Book
- title
- author
- isbn
- year
- stock

### Order
- items: [{ bookId, quantity }]
- date
- status

### Event
- name
- date
- description
- status (open/closed)

---

## 🔄 Flux de données : Exemple “Passer une commande”
1. Le client envoie une requête POST `/orders`
2. Le controller valide les données
3. Le service vérifie le stock
4. Le service crée la commande
5. Le service met à jour le stock
6. Le controller renvoie la réponse