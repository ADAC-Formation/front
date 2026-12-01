# Proposal

## Why

La chargée de formation veut télécharger la liste des formations et celle des stagiaires au format Excel (notes de la réunion du 2026-11-27, cartes NOTES-24 #95 et NOTES-27 #98). Aujourd'hui, elle ne peut que les consulter à l'écran.

## What Changes

Côté **front** seulement : aucun changement du back, aucun nouvel endpoint (E1).

- Un bouton « Télécharger » dans l'en-tête de la liste des formations, des stagiaires et des formateurs, pour la chargée de formation (E5).
- Au clic, le front relit toute la liste (filtres ignorés, E2), construit un `.xlsx` d'une feuille et le télécharge (`formations-AAAA-MM-JJ.xlsx`…).
- Colonnes (E3) : formations → Intitulé, Catégorie, Début, Fin, Modalité, Statut, Formateur, Inscrits ; comptes → Nom, Prénom, E-mail, Statut du compte, Créé le, Formations.
- Formations d'un stagiaire : une requête `GET /users/{id}/inscriptions` par stagiaire, quatre à la fois ; tout ou rien en cas d'erreur (E4). Formations d'un formateur : celles qu'il anime, lues dans `GET /formations`.
- Nouvelles décisions **E1 à E5** dans `docs/decisions/decisions-exports.md`.

Hors périmètre : export de ce que la liste affiche (filtres appliqués) ; fichier réimportable ; bouton pour le formateur ; endpoint d'export ou d'inscriptions groupées dans le back (à proposer à Charlotte si la liste des stagiaires grossit, E4) ; export CSV.

Tickets du back : aucun (NOTES-24 et NOTES-27 viennent des notes de réunion).

## Capabilities

### New Capabilities
- `list-exports` : export Excel des listes de formations, de stagiaires et de formateurs pour la chargée de formation.

### Modified Capabilities
- Aucune : les listes gardent leur comportement, seul un bouton s'ajoute à leur en-tête.

## Impact

- Nouveau dossier `src/features/exports/` : colonnes et lignes (fonctions pures), écriture du fichier (import à la demande de `write-excel-file/browser`), requêtes à concurrence limitée, hook `useExcelExport` (occupé / erreur).
- `src/features/formations/pages/FormationListPage.jsx` et `src/features/accounts/pages/AccountListPage.jsx` : le bouton et son message d'erreur.
- Appels au clic : `GET /formations` ; `GET /users/{type}` ; `GET /users/{id}/inscriptions` par stagiaire (export des stagiaires) ; `GET /formations` (export des formateurs).
- Tests : fonctions pures, hook, pages (bouton selon le rôle, contenu passé à l'écrivain mocké, erreur), jest-axe.
- Docs : `decisions-exports.md` (E1–E5), `docs/README.md`, `docs/dev/etat-front.md`.
