# Design

## Context

`FormationListPage` reçoit toute la liste du périmètre (`useFormations({ status })`) et calcule dans un `useMemo` la liste affichée (`filterFormations` puis `sortFormations`, `listView.js`). Recherche, catégorie, tri et périmètre sont dans des `useState` ; le statut aussi, et il relance l'appel. Motivation : voir proposal.md.

## Goals / Non-Goals

**Goals:**
- Découpage par une fonction pure, testée seule, qui ne renvoie jamais une page vide quand il reste des formations.
- Navigation partagée dans `components/molecules`, réutilisable si une autre liste doit être paginée.

**Non-Goals:**
- Page dans l'URL (F26) ; pagination des autres listes.

## Decisions

### 1. `paginate(items, page, pageSize)` dans `src/utils/pagination.js`
Renvoie `{ items, page, pageCount }`. `pageCount` vaut au moins 1. `page` est ramenée entre 1 et `pageCount` : si la liste rétrécit sous la page courante (formation archivée ailleurs, rechargement), la dernière page s'affiche au lieu d'une page vide. `FORMATIONS_PAGE_SIZE = 10` dans `listView.js`.

### 2. Retour à la page 1 par les gestionnaires de changement
Chaque `onChange` des filtres passe par `withPageReset(setter)`, qui appelle le setter puis `setPage(1)`. Alternative écartée : un `useEffect` sur les filtres (un rendu de plus, avec la mauvaise page affichée entre les deux).

### 3. Molécule `Pagination`
Props `page`, `pageCount`, `onPageChange`. `<nav aria-label="Pagination">` ; « Précédent » et « Suivant » sont des `<button>` désactivés aux extrémités ; « Page X sur Y » est du texte entre les deux. Rien n'est rendu si `pageCount <= 1`. Style repris de `.secondaryAction` (bordure, rayon 12 px), cibles de 44 px au moins. La `nav` est un conteneur de requête : sous 24 rem, « Page X sur Y » passe au-dessus des deux boutons, qui restent côte à côte (au passage manuel à 390 px, « Suivant » passait seul à la ligne).

Alternative écartée : numéros de page cliquables. Avec quelques pages, « Précédent / Suivant » suffit et reste lisible sur mobile.

### 4. Focus sur le titre de la carte
Au clic sur « Précédent » ou « Suivant », le titre `h2` de la carte (`tabIndex={-1}`) reçoit le focus (la vue y défile) ; il prend la largeur de son texte pour que l'anneau de focus clavier ne fasse pas toute la carte : le lecteur d'écran repart du début de la nouvelle page, et un bouton désactivé à la dernière page ne fait pas perdre le focus.
