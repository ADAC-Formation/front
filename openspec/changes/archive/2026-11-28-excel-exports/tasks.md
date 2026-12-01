# Tasks

Front seul, branche `feature/excel-exports` créée depuis `dev`. TDD : chaque tâche commence par un test qui échoue pour la bonne raison (RED), puis le code minimal (GREEN). Un commit par groupe, en Conventional Commits.

## 1. Préparation

- [x] 1.1 Questions tranchées par Manon (E2, E3, E4, E5) ; branche `feature/excel-exports` depuis `dev`

## 2. Fonctions pures (TDD)

- [x] 2.1 RED : `exportFile.test.js` (nom du fichier en date locale ; `writeExcel` passe lignes, colonnes, feuille, ligne figée et nom à l'écrivain mocké) ; `mapWithLimit.test.js` (ordre gardé, quatre en cours au plus, rejet à la première erreur) ; `formationExport.test.js` (en-têtes, cellules : dates UTC, « Distanciel », « Archivée », nombre d'inscrits, catégorie / formateur absents) ; `accountExport.test.js` (en-têtes, statut, date de création, `formationsCell`). Vérifier RED
- [x] 2.2 GREEN : les quatre modules. Vérifier les tests verts

## 3. Export de bout en bout et hook (TDD)

- [x] 3.1 RED : `exportFormations()` (appel sans `status`, tri par date) ; `exportAccounts('stagiaires')` (sans `active`, une requête par stagiaire, tri nom/prénom, tout ou rien) ; `exportAccounts('formateurs')` (formations animées, aucun appel d'inscriptions) ; `useExcelExport` (occupé, erreur, erreur effacée au nouvel essai). MSW + écrivain mocké. Vérifier RED
- [x] 3.2 GREEN. Vérifier les tests verts

## 4. Boutons dans les pages (TDD)

- [x] 4.1 RED : `FormationListPage` et `AccountListPage` : bouton pour `SUPER_ADMIN` seulement, toutes les lignes malgré un filtre, « Préparation du fichier… » désactivé, message d'erreur, jest-axe. Vérifier RED
- [x] 4.2 GREEN : bouton et message dans les deux pages, style (pleine largeur sous 640 px, sans mouvement si « réduire les animations »). Vérifier les tests verts

## 5. Fin

- [x] 5.1 `npm run check` vert
- [x] 5.2 Passage manuel sur le vrai back local : ouvrir les trois fichiers, vérifier dates, libellés, formations des comptes ; captures 1440 / 390 px (fait le 2026-11-28 : 18 formations, 21 stagiaires, 8 formateurs ; dates lues comme des dates)
- [x] 5.3 Docs : `docs/README.md` (index E), `docs/dev/etat-front.md` ; cocher ce fichier
