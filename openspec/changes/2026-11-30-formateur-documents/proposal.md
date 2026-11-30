# Proposal

## Why

Le formateur n'a pas d'endroit pour garder les supports qu'il réutilise d'une session à l'autre : il doit déposer à nouveau chaque fichier sur la page de chaque formation. Ses autres fichiers sont dispersés sur `/profile` (« Mes documents » en lecture seule, « Parcours et qualifications »). NOTES-08 (#78), élargie par Manon le 2026-11-30 ; conception validée dans `docs/decisions/decisions-documents-formateur.md` (K1–K10).

## What Changes

**Côtés concernés : front et back** (le back est modifié par Manon sur une branche de travail, D66 ; changement de schéma décidé par Manon, K4).

- **Back** : un document rattaché à un compte a une catégorie, `QUALIFICATION` ou `LIBRARY` (migration `V10`, colonne `documents.category` ; les documents de compte existants passent à `QUALIFICATION`). `POST /api/documents` et `GET /api/documents?userId=` acceptent `category`. S'il est absent, c'est `QUALIFICATION`, donc le front actuel ne change pas de comportement. `DocumentResponse.category`.
- **Back** : nouvel endpoint `POST /api/documents/{id}/copies` `{ formationId }`. Il copie un document `LIBRARY` dans une formation : nouveau document, déposé par l'appelant, avec les mêmes droits, la même règle d'archivage et la même notification `DOCUMENT_UPLOADED` (et son e-mail) qu'un dépôt sur la formation (K5).
- **Back** : la notification `QUALIFICATION_UPLOADED` (V9) part seulement pour la catégorie `QUALIFICATION` ; un dépôt `LIBRARY` ne notifie personne (K8).
- **Back** : `tech.md` mis à jour ; journal dans `docs/charlotte/changements-back.md` ; point pour Charlotte (Q26).
- **Front** : tuile « Documents » dans la page « Gestion » du formateur (K1). Elle ouvre une nouvelle page « Mes documents » (`/mes-documents`, formateur seulement) en trois onglets : « Parcours et qualifications », « Supports à envoyer », « Envoyés dans mes formations » (K2, K9).
- **Front** : « Supports à envoyer » permet de déposer, télécharger et supprimer. « Envoyer » ouvre une boîte avec les formations non archivées du formateur en cases à cocher, envoie une copie dans chacune et affiche un récapitulatif des réussites et des échecs (K5, K6).
- **Front** : la fiche d'un formateur vue par la chargée de formation gagne une section « Supports à envoyer » avec les mêmes actions, « Envoyer » compris, limitées aux formations de ce formateur (K3, K7).
- **Front** : le `/profile` du formateur perd « Mes documents » et « Parcours et qualifications », qui vont dans « Mes documents » (K2). Le stagiaire ne change pas.

**Hors périmètre** : trace des formations où un support a été envoyé (K10, reportée) ; espace de supports pour la chargée de formation elle-même ; envoi dans une inscription (au lieu d'une formation) ; catégories ou dossiers dans les supports ; durée de conservation (V7, attend l'ADAC).

Aucun ticket de `back-readonly/docs/TICKETS.md` ne couvre cette fonctionnalité : elle vient des notes de l'ADAC (NOTES-08).

## Capabilities

### New Capabilities
- `formateur-supports` : supports à envoyer d'un formateur (dépôt, liste, téléchargement, suppression, droits par rôle) et leur envoi en copie dans des formations.
- `formateur-documents-page` : page « Mes documents » du formateur (tuile, onglets, route réservée) et retrait des sections de documents de son profil.

### Modified Capabilities
- `formateur-qualifications` : les exigences « Fichiers rattachés à un compte formateur » (catégorie), « Notification de la chargée de formation, sans e-mail » (seulement `QUALIFICATION`) et « Section « Parcours et qualifications » » (déplacée de `/profile` vers « Mes documents ») changent.
- `document-types` : « Accès réservé à la chargée de formation » précise que le formateur a sa propre tuile « Documents » (vers « Mes documents »), distincte de la tuile du catalogue.

## Impact

- **Back** (`../back-readonly`, branche `feature/formateur-supports` depuis `origin/dev`) : `V10__add_document_category.sql`, `DocumentCategory` (nouvelle énumération), `Document`, `DocumentResponse`, `DocumentMapper`, `DocumentRepository`, `DocumentController`, `DocumentService(Impl)`, `StorageService(Impl)` (dépôt d'octets), `docs/tech.md`, `docs/DB_MODEL.mmd`.
- **Front** : `features/documents/api.js` et `hooks.js` (catégorie, copie), `DocumentList` (action « Envoyer »), `FormationPicker` (filtre par formateur), nouveau dossier `features/supports/`, nouvelle page `features/supports/pages/FormateurDocumentsPage`, `ManagementMenu`, `router.jsx`, `SiteMapPage`, `ProfilePage`, `AccountDetailPage`, `QualificationsSection` (catégorie), mocks MSW `src/test/documents.js`.
- **API** : additive. Un appel sans `category` se comporte comme avant ; un nouvel endpoint.
- **Données** : une migration avec mise à jour des lignes de compte existantes (`category = 'QUALIFICATION'`) ; rien d'autre ne change.
