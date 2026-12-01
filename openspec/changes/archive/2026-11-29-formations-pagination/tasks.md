# Tasks

Front seul, branche `feature/formations-pagination` créée depuis `dev`. TDD : chaque tâche commence par un test qui échoue pour la bonne raison (RED), puis le code minimal (GREEN).

## 1. Préparation

- [x] 1.1 Back vérifié : `GET /formations` sans pagination. Questions tranchées par Manon (retour à la page 1, page hors de l'URL, F26) ; branche `feature/formations-pagination` depuis `dev`

## 2. Fonction pure et molécule (TDD)

- [x] 2.1 RED : `pagination.test.js` (découpage, `pageCount` ≥ 1, page ramenée entre 1 et `pageCount`) ; `Pagination.test.jsx` (rien sous deux pages, « Page X sur Y », boutons désactivés aux extrémités, `onPageChange`, jest-axe). Vérifier RED
- [x] 2.2 GREEN : `paginate`, `Pagination` et son style. Vérifier les tests verts

## 3. Liste des formations (TDD)

- [x] 3.1 RED : `FormationListPage` : 10 cartes sur 23, total gardé, « Suivant » / « Précédent » sans appel au back, focus sur le titre, retour à la page 1 (recherche, catégorie, tri, statut), pas de navigation sous 11 formations, jest-axe avec la navigation. Vérifier RED
- [x] 3.2 GREEN. Vérifier les tests verts

## 4. Fin

- [x] 4.1 Docs : F26, `etat-front.md`
- [x] 4.2 `npm run check` vert ; passage manuel sur le vrai back local (D30) : 16 formations actives, 1440 px clair et 390 px sombre, souris et clavier. Corrigé au passage : « Suivant » seul à la ligne à 390 px (requête de conteneur, test de feuille de style), anneau de focus du titre sur toute la largeur
