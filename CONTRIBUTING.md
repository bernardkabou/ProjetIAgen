# CONTRIBUTING.md – Règles de contribution

## 🧩 Style de code
- Utiliser ES Modules (`import/export`)
- Respecter ESLint Standard
- Pas de `var`
- Noms explicites pour variables et fonctions

---

## 📂 Structure obligatoire
- Toute logique métier doit être dans `/services`
- Les routes doivent rester simples
- Les modèles doivent être dans `/models`
- Les contrôleurs ne doivent contenir que :
  - validation
  - appel au service
  - formatage de la réponse

---

## 🧪 Tests
- Utiliser Jest
- Tester les services en priorité
- Mocker les appels MongoDB

---

## 🔀 Git workflow
- Une branche par fonctionnalité
- Messages de commit clairs :
  - `feat: ajout recherche multi-critères`
  - `fix: correction décrémentation stock`
  - `refactor: extraction logique commande`

---

## 🧠 Bonnes pratiques
- Toujours valider les données entrantes
- Ne jamais mélanger logique métier et logique HTTP
- Documenter les fonctions importantes avec JSDoc