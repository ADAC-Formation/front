# Proposal

## Why

L'indicateur Qualiopi 21 demande de prouver les compétences des intervenants (parcours, qualifications : CV, diplômes). Les notes de l'ADAC (NOTES-07) demandent d'« ajouter des CV aux profils formateurs ». Aujourd'hui un document du back est rattaché à une formation ou à une inscription, jamais à une personne. Conception validée dans `docs/decisions/decisions-cv-formateurs.md` (V1–V12).

## What Changes

**Côtés concernés : front et back** (le back est modifié par Manon sur une branche de travail, V12 / D66).

- **Back** — un document peut être rattaché à un compte formateur : colonne `documents.owner_user_id`, contrainte « exactement un rattachement » parmi formation, inscription et compte (migration `V9`).
- **Back** — `POST /api/documents` accepte `userId` ; `GET /api/documents?userId=` ; `DocumentResponse.userId`. Droits : le formateur sur son propre compte, la chargée de formation sur tout compte formateur ; `400` si le compte n'est pas un formateur ; `409` au dépôt sur un compte suspendu (V7) ; téléchargement et suppression suivent les mêmes droits.
- **Back** — nouvelle notification `QUALIFICATION_UPLOADED` (`entityType = USER`, `entityId` = le formateur) pour chaque chargée de formation active quand un formateur dépose lui-même ; **jamais d'e-mail** pour ce type (exception ponctuelle à M2, V9).
- **Back** — `tech.md` mis à jour ; journal dans `docs/charlotte/changements-back.md`.
- **Front** — section « Parcours et qualifications » : sur `/profile` du formateur (dépôt, téléchargement, suppression) et sur `/admin/formateurs/:id` pour la chargée de formation seulement (V4, V10). Sur un compte suspendu, pas de zone de dépôt (V7).
- **Front** — la cloche ouvre une notification `USER` sur `/admin/formateurs/:entityId`.

**Hors périmètre** : créneaux nommés (CV, diplôme…) ; section pour la chargée de formation (V6) ; durée de conservation des fichiers (attend l'ADAC, V7) ; visibilité par les stagiaires ou les autres formateurs (V4) ; suppression automatique à la suspension.

Aucun ticket de `back-readonly/docs/TICKETS.md` ne couvre cette fonctionnalité : elle vient des notes de l'ADAC (NOTES-07).

## Capabilities

### New Capabilities
- `formateur-qualifications` : fichiers « Parcours et qualifications » d'un formateur — dépôt, liste, téléchargement, suppression, droits par rôle, compte suspendu, notification à la chargée de formation.

### Modified Capabilities
- `in-app-notifications` : l'exigence « Ouvrir une notification » gagne la cible `USER` → `/admin/formateurs/:entityId`.

## Impact

- **Back** (`../back-readonly`, branche `feature/formateur-qualifications` depuis `origin/dev`) : `V9__add_document_owner_user.sql`, `Document`, `DocumentResponse`, `DocumentMapper`, `DocumentRepository`, `DocumentController`, `DocumentService(Impl)`, `NotificationType`, `EntityType`, `NotificationServiceImpl`, `docs/tech.md`, `docs/DB_MODEL.mmd`.
- **Front** : `features/documents/api.js` et `hooks.js` (cible `{ userId }`), nouveau dossier `features/qualifications/`, `ProfilePage`, `AccountDetailPage`, `features/notifications/notificationTargets.js`, mock MSW `src/test/documents.js`.
- **API** : additive ; aucun endpoint existant ne change de comportement pour les cibles formation et inscription.
- **Données** : une migration additive ; aucune donnée existante modifiée.
