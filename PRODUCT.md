# PRODUCT.md – Librairie Web

## 🎯 Vision du produit
La librairie souhaite disposer d’une application web simple et efficace permettant :
- de gérer son stock de livres,
- de permettre aux clients de rechercher des ouvrages,
- de passer des commandes,
- de consulter et suivre les événements organisés par la librairie.

L’objectif est de moderniser la gestion interne tout en offrant une meilleure expérience aux usagers.

---

## 🧩 Fonctionnalités principales

### 📚 Gestion des livres
- Ajouter des livres en batch (import massif)
- Consulter les livres en stock
- Rechercher un livre par :
  - titre
  - auteur
  - ISBN
  - année de parution
  - combinaisons multiples
- Voir les détails d’un livre

### 🛒 Gestion des commandes
- Passer une commande
- Vérifier le stock avant validation
- Décrémenter le stock automatiquement
- Retourner un message clair en cas de stock insuffisant

### 🎉 Gestion des événements
- Ajouter un événement (nom, date, description)
- Clore un événement
- Consulter les événements ouverts

---

## 👥 Utilisateurs cibles
- **Clients** : consultation, recherche, participation aux événements
- **Employés de la librairie** : gestion du stock, commandes, événements
- **Administrateurs** : gestion avancée (optionnel)

---

## 📌 Contraintes
- Interface simple et intuitive
- API REST claire et documentée
- Base de données adaptée à des recherches flexibles
- Architecture modulaire et maintenable