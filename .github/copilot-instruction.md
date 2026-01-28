# Copilot Instructions – Projet Librairie Web

## 🎯 Objectif du projet
Ce projet consiste à développer une application web pour une librairie locale permettant :
- l’ajout de livres en batch,
- la consultation du stock,
- la recherche multi-critères (titre, auteur, ISBN, année),
- la gestion des commandes (avec mise à jour du stock),
- la gestion des événements (création, clôture).

Copilot doit générer du code cohérent avec cette architecture et ces fonctionnalités.

---

## 🏗️ Architecture attendue
Copilot doit respecter l’organisation suivante :

### Backend
- **Node.js + Express**
- Architecture **MVC + Services**
- Base de données **MongoDB**
- Collections : `books`, `orders`, `events`

### Structure des dossiers
/src /models /controllers /services /routes /utils


### Modèles attendus
#### Book
- title (string)
- author (string)
- isbn (string)
- year (number)
- stock (number)

#### Order
- items: [{ bookId, quantity }]
- date
- status

#### Event
- name
- date
- description
- status (open/closed)

---

## 🧱 Règles de génération de code
Copilot doit :

### Style & conventions
- Utiliser **ES Modules** (`import/export`)
- Respecter **ESLint standard** (pas de `var`, pas de code mort)
- Générer du code **clair, commenté, lisible**
- Utiliser des noms explicites pour les variables et fonctions

### Backend
- Toujours séparer :
  - **routes** (Express)
  - **controllers** (logique HTTP)
  - **services** (logique métier)
  - **models** (Mongoose)
- Ne jamais mettre la logique métier dans les routes
- Utiliser `async/await` pour toutes les opérations asynchrones
- Gérer les erreurs avec un middleware dédié

### Recherche de livres
Copilot doit générer une recherche capable de filtrer par :
- titre
- auteur
- ISBN
- année
- combinaisons multiples

### Commandes
- Vérifier le stock avant validation
- Décrémenter le stock après commande
- Retourner un message clair en cas de stock insuffisant

### Événements
- Ajouter un événement avec statut `open`
- Clore un événement en passant le statut à `closed`

---

## 🧪 Tests
Copilot doit :
- générer des tests unitaires avec **Jest**
- mocker les appels à la base de données
- tester les services, pas seulement les routes

---

## 📚 Documentation
Copilot doit :
- générer des commentaires JSDoc pour les services
- proposer un README clair si demandé
- générer des exemples d’appels API

---

## 🚫 Ce que Copilot doit éviter
- Générer du code non utilisé
- Mélanger logique métier et logique HTTP
- Créer des fichiers sans respecter la structure
- Utiliser des librairies non demandées
- Générer du code non sécurisé (ex : requêtes sans validation)

---

## 🧠 Prompts recommandés
Copilot doit répondre efficacement aux prompts suivants :
- “Génère-moi le modèle Mongoose pour Book”
- “Crée un service pour rechercher un livre par plusieurs critères”
- “Génère les routes Express pour les commandes”
- “Ajoute un test Jest pour le service de création de commande”

---

## ✔️ Objectif final
Copilot doit aider à produire une application :
- cohérente,
- maintenable,
- testée,
- conforme à l’architecture définie,
- et adaptée au besoin de la librairie.


# Project Guidelines

- [Product Vision and Goals](../PRODUCT.md)
- [System Architecture and Design Principles](../ARCHITECTURE.md)
- [Contributing Guidelines](../CONTRIBUTING.md)