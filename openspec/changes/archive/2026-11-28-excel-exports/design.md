# Design

## Context

Les deux pages de liste existent : `FormationListPage` (`useFormations({ status })`, filtres et tri côté client) et `AccountListPage` (même page pour stagiaires et formateurs, `useAccounts(kind, { active })`). Les modèles d'import produisent déjà des `.xlsx` dans le navigateur avec `write-excel-file` 4 (`import('write-excel-file/browser')`, `writeExcelFile(...).toFile(nom)`, F18), mockés dans les tests. Les libellés existent : `modaliteLabel` (`formationLabels.js`), `accountStatus` / `accountStatusLabels` (`accountKinds.js`), tri `sortFormations(…, 'date')` (`listView.js`). Les appels aussi : `listFormations`, `listAccounts`, `listUserInscriptions`. Motivation : voir proposal.md.

## Goals / Non-Goals

**Goals:**
- Colonnes et lignes calculées par des fonctions pures, testées seules.
- Bibliothèque chargée au clic seulement (D59) ; aucun appel tant que personne ne clique.
- Un seul composant de logique (hook) pour l'état occupé / erreur, partagé par les deux pages.

**Non-Goals:**
- Cache TanStack pour l'export : les données sont relues au clic (E2) ; l'export ne touche pas au cache des listes.
- Contenu réel du `.xlsx` en test : la bibliothèque est mockée, le fichier est vérifié au passage manuel (comme F18).

## Decisions

### 1. Dossier `src/features/exports/`
- `exportFile.js` : `exportFileName(base, date)` (date locale `AAAA-MM-JJ`) et `writeExcel({ rows, columns, sheet, fileName })`, qui importe `write-excel-file/browser` à la demande et appelle `writeExcelFile(rows, { columns, sheet, stickyRowsCount: 1 }).toFile(fileName)`.
- `formationExport.js` : `FORMATION_COLUMNS` (en-tête en gras, `cell(formation)` → `{ value, type, format }`, largeur) et `exportFormations()`.
- `accountExport.js` : `ACCOUNT_COLUMNS`, `formationsCell(formations)` (tri, « ; », « (archivée) »), `exportAccounts(kind)` : stagiaires → inscriptions par compte ; formateurs → `GET /formations` regroupé par `formateur.id`.
- `mapWithLimit.js` : `mapWithLimit(items, limit, fn)` garde l'ordre des résultats, `limit` promesses en cours au plus, rejette à la première erreur (E4).
- `useExcelExport.js` : `useExcelExport(run)` → `{ start, isBusy, error }` ; `error` vaut le message fixe de la spec, remis à `null` au clic suivant.

Alternative écartée : un composant `ExportButton` qui rend bouton et message ensemble. Le message doit s'afficher sous l'en-tête (pleine largeur) et non dans la rangée de boutons ; le hook laisse chaque page placer les deux.

### 2. Dates sans décalage
`LocalDate` (`2026-03-10`) → `new Date(Date.UTC(2026, 2, 10))` ; `createdAt` (`OffsetDateTime`) → jour local (comme l'écran), puis minuit UTC de ce jour. `write-excel-file` écrit la date en numéro de série à partir de l'heure UTC : la cellule montre donc le bon jour quel que soit le fuseau. Format `dd/mm/yyyy`.

### 3. Bouton dans l'en-tête
Un `<button type="button">` dans `headerActions`, avec le style des actions secondaires de chaque page (`secondaryAction` des comptes ; style équivalent à ajouter côté formations si `createButton` ne convient pas à un `<button>`). Texte « Télécharger » / « Préparation du fichier… » ; `disabled` pendant la préparation. Message d'erreur : `Alert variant="error"` sous l'en-tête.

## Risks / Trade-offs

- **N requêtes pour les stagiaires** : quelques secondes pour quelques centaines de stagiaires. Acceptable pour un export ponctuel ; un endpoint groupé du back réglerait le problème (E4, à proposer à Charlotte si besoin).
- **Taille du bundle** : la bibliothèque est déjà dans un morceau séparé (imports des modèles) ; `check-bundle` le vérifie.
