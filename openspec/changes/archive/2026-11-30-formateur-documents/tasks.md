# Tasks

Ordre : back d'abord, puis front. TDD obligatoire : chaque groupe commence par des tests rouges (RED confirmé), puis l'implémentation minimale (GREEN confirmé). Un commit par groupe, en Conventional Commits. Ne jamais pousser sans demande de Manon.

## 1. Back — préparation

- [x] 1.1 Dans `../back-readonly` : `git status` propre, `git fetch origin`, créer `feature/formateur-supports` depuis `origin/dev`. Lire `AGENTS.md`, `CLAUDE.md` et `docs/BACKEND_WORKFLOW.md`. Base Postgres jetable sur 55432. `mvn clean test` vert sur la base de départ.

## 2. Back — catégorie (schéma, entité, service)

- [x] 2.1 Écrire les tests RED :
  - `FlywayMigrationTest` : V10 appliquée ; une ligne de compte existante passe à `QUALIFICATION`.
  - `DocumentRepositoryTest` : `findAllByOwnerAndCategory` ; contrainte catégorie ⇔ compte.
  - `DocumentMapperTest` : `category`.
  - `DocumentServiceImplTest` : `category` par défaut `QUALIFICATION`, `LIBRARY` gardé, `category` avec une autre cible → `400`, liste filtrée, notification `QUALIFICATION_UPLOADED` seulement pour `QUALIFICATION`.
  - `DocumentControllerTest` : `category` en multipart et en query, valeur inconnue → `400`.
- [x] 2.2 Implémenter `V10__add_document_category.sql`, `DocumentCategory`, `Document.category`, `DocumentRepository`, `DocumentResponse.category`, `DocumentMapper`, `DocumentService(Impl)` et `DocumentController`. GREEN. Commit `feat(documents): categorise account documents (qualification, library)`.

## 3. Back — copie dans une formation

- [x] 3.1 Écrire les tests RED :
  - `StorageServiceImplTest` : `upload(byte[]…)` ; `upload(MultipartFile…)` délègue.
  - `DocumentServiceImplTest` : copie réussie (nouveau document, `uploadedBy` = appelant, inscrits notifiés), source non `LIBRARY` → `400`, support d'un autre formateur → `403`, formation d'un autre formateur → `403`, chargée sur toute formation, archivée → `409`, inconnus → `404`, fichier supprimé si l'enregistrement échoue, suppression de la source sans effet sur la copie.
  - `DocumentControllerTest` : `POST /api/documents/{id}/copies` → `201`, corps sans `formationId` → `400`.
- [x] 3.2 Implémenter `StorageService(Impl).upload(byte[]…)`, `CopyDocumentRequest`, `DocumentService(Impl).copyToFormation` et l'endpoint. GREEN ciblé, puis `mvn clean test` complet. Commit `feat(documents): send a library document to a formation as a copy`.

## 4. Back — contrat, revue et journal

- [x] 4.1 Mettre à jour `docs/tech.md` (§ 6 : `category`, son défaut et ses refus, `DocumentResponse.category`, `POST /documents/{id}/copies` avec ses codes ; § 8 : `QUALIFICATION_UPLOADED` seulement pour `QUALIFICATION`) et `docs/DB_MODEL.mmd`. Commit `docs(documents): document library documents and copies`.
- [x] 4.2 Relire à la main le diff de la branche ; corriger ; `mvn clean test` vert.
- [x] 4.3 Ajouter l'entrée du 2026-11-30 dans `docs/charlotte/changements-back.md` et Q26 dans `points-pour-charlotte.md` (migration V10, nouvel endpoint, à relire et merger).

## 5. Front — API, hooks et mocks

- [x] 5.1 Écrire les tests RED :
  - `api` : `{ userId, category }` envoyé ; `category` sans `userId` refusé ; `copyDocument` poste `{ formationId }`.
  - `hooks` : `documentsKey` distinct par catégorie ; `useSendSupport` agrège `sent` / `failed` et invalide les formations réussies.
  - `mockDocumentApi` : filtre `category` (défaut `QUALIFICATION`) et `POST /documents/:id/copies` (réussite, ou erreur par formation).
- [x] 5.2 Implémenter. `QualificationsSection` passe `category: 'QUALIFICATION'`. GREEN. Commit `feat(documents): document categories and copy to formation`.

## 6. Front — « Supports à envoyer » et boîte « Envoyer »

- [x] 6.1 Écrire les tests RED :
  - `supportRights.test.js`.
  - `FormationPicker.test.jsx` : prop `formateurId`.
  - `DocumentList` : `renderActions`.
  - `SupportsSection.test.jsx` : liste, vide « Aucun support pour le moment », dépôt `LIBRARY`, suppression confirmée, suspendu sans dépôt, autre formateur sans requête, jest-axe.
  - `SendSupportDialog.test.jsx` : formations du formateur seulement, validation impossible sans case cochée, envoi dans deux formations, échec partiel, aucune formation, focus rendu à « Envoyer », jest-axe.
- [x] 6.2 Implémenter `features/supports/` (droits, section, boîte), `FormationPicker.formateurId` et `DocumentList.renderActions`. GREEN. Commit `feat(supports): formateur "Supports à envoyer" with send to formations`.

## 7. Front — page « Mes documents », tuile, route, profil, fiche

- [x] 7.1 Écrire les tests RED :
  - `FormateurDocumentsPage.test.jsx` : titre, trois onglets dans l'ordre, premier ouvert, « Envoyés dans mes formations » en lecture seule, jest-axe.
  - `router` : `/mes-documents` refusé à la chargée et au stagiaire.
  - `ManagementMenu.test.jsx` : tuile Documents → `/mes-documents` pour le formateur ; catalogue inchangé pour la chargée.
  - `SiteMapPage.test.jsx` : « Mes documents » pour l'`ADMIN` seulement.
  - `ProfilePage.test.jsx` : formateur sans section de documents ni appel `/documents` ; stagiaire inchangé.
  - `AccountDetailPage.test.jsx` : la chargée voit « Supports à envoyer » ; un formateur sur la fiche d'un autre ne la voit pas.
  - Couverture `BackButton`.
- [x] 7.2 Implémenter `FormateurDocumentsPage` (`lazyPage`, `PageShell`, `BackButton`), la route, la tuile, le plan du site, `ProfilePage` et `AccountDetailPage`. GREEN. `npm run check` vert. Commit `feat(supports): formateur "Mes documents" page from Gestion`.

## 8. Vérification et docs

- [x] 8.1 Reconstruire le back local sur la branche (V10 appliquée). Passage dans Chrome (playwright-core), à 1440 et 390 px :
  - Le formateur : Gestion → Documents → dépose un support, l'envoie dans deux formations, voit la copie dans « Envoyés dans mes formations », supprime le support et vérifie que la copie reste dans la formation.
  - La chargée : envoie depuis la fiche du formateur.
  - Le profil du formateur n'a plus de documents.
  Noter ce qui n'est couvert que par les tests.
- [x] 8.2 Mettre à jour `docs/dev/etat-front.md`, le statut de `decisions-documents-formateur.md`, `docs/adac/notes-adac.md` (point 8) et l'issue #78 (sans la fermer avant l'accord de Manon). Commit `docs: record formateur documents page (NOTES-08)`.
