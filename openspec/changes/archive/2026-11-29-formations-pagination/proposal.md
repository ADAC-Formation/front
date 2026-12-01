# Proposal

## Why

La liste des formations s'affiche d'un bloc. Avec une saison complète, elle devient longue à parcourir (notes de la réunion du 2026-11-27, carte NOTES-21 #92 : « 10 formations par page »).

## What Changes

Côté **front** seulement : le back ne pagine pas `GET /formations` (paramètres `status` et `categoryId` seulement, vérifié sur `dev`), et le volume reste faible (F2). Aucun nouvel appel.

- La liste filtrée et triée est découpée en pages de 10 formations (F26).
- Sous la liste : « Précédent », « Page X sur Y », « Suivant », dans une navigation « Pagination ». Rien n'est affiché quand tout tient sur une page.
- Le compteur de la carte (« 23 formations ») garde le total.
- Recherche, catégorie, tri, statut ou périmètre modifié → retour à la page 1 (F26).
- Page gardée dans l'état de la page, pas dans l'URL : au retour du détail d'une formation, la liste repart de la page 1, comme ses filtres (F26).
- Au changement de page, le focus va sur le titre de la carte.

Hors périmètre : pagination des listes de comptes, de documents ou de conversations ; pagination par le back ; choix du nombre par page.

## Capabilities

### New Capabilities
- Aucune.

### Modified Capabilities
- `formation-browsing` : la liste des formations est paginée.

## Impact

- `src/utils/pagination.js` : `paginate(items, page, pageSize)` (fonction pure).
- `src/components/molecules/Pagination/` : navigation réutilisable (boutons, « Page X sur Y »).
- `src/features/formations/pages/FormationListPage.jsx` : état `page`, retour à la page 1, focus.
- Tests : `paginate`, `Pagination`, page (découpage, navigation, retour à la page 1, focus), jest-axe.
- Docs : `decisions-formations.md` (F26), `docs/dev/etat-front.md`.
