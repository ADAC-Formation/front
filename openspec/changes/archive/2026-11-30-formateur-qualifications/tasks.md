# Tasks

Ordre : back d'abord, puis front. TDD obligatoire : chaque groupe commence par des tests rouges (RED confirmé), puis l'implémentation minimale (GREEN confirmé). Un commit par groupe, Conventional Commits. Ne jamais pousser sans demande de Manon.

## 1. Back — préparation

- [x] 1.1 Dans `../back-readonly` : `git status` propre, `git fetch origin`, créer `feature/formateur-qualifications` depuis `origin/dev` ; base Postgres jetable sur 55432 ; `mvn clean test` vert sur la base de départ

## 2. Back — schéma et entité

- [x] 2.1 Écrire les tests RED : migration `V9` appliquée (FlywayMigrationTest), `DocumentRepositoryTest` (un document rattaché à un compte s'enregistre et se lit par `findAllByOwner` ; deux cibles refusées par la contrainte), `DocumentMapperTest` (`userId`)
- [x] 2.2 Implémenter `V9__add_document_owner_user.sql`, `Document.owner`, `DocumentRepository.findAllByOwner`, `DocumentResponse.userId`, `DocumentMapper` ; GREEN ; commit `feat(documents): attach a document to a formateur account`

## 3. Back — service, contrôleur, notification

- [x] 3.1 Écrire les tests RED : `DocumentServiceImplTest` (dépôt, liste, téléchargement, suppression sur compte selon D-2 et D-3 ; trois cibles exclusives ; cible inconnue / non formateur ; notification des `SUPER_ADMIN` actifs seulement pour un dépôt du formateur), `DocumentControllerTest` (`userId` en multipart et en query), `NotificationServiceImplTest` (`QUALIFICATION_UPLOADED` enregistrée sans e-mail ; `pathFor(USER)`)
- [x] 3.2 Implémenter `NotificationType.sendsEmail`, `EntityType.USER`, `NotificationServiceImpl`, `DocumentService(Impl)`, `DocumentController` ; GREEN ciblé puis `mvn clean test` complet ; commit `feat(documents): formateur qualification files with chargée notification`

## 4. Back — contrat, revue et journal

- [x] 4.1 `docs/tech.md` (§ 6 cible `userId`, droits, `409` suspendu ; `DocumentResponse.userId` ; § 8 type `QUALIFICATION_UPLOADED`, `entityType USER`, sans e-mail), `docs/DB_MODEL.mmd` ; commit `docs(documents): document formateur qualification files`
- [x] 4.2 Revue manuelle du diff de la branche (`review-code` absent) ; corrections ; `mvn clean test` vert
- [x] 4.3 Entrée du 2026-11-30 dans `docs/charlotte/changements-back.md` ; Q25 à jour

## 5. Front — cible `userId` et cloche

- [x] 5.1 Tests RED : `api` (cible `{ userId }`, refus de deux cibles), mock `mockDocumentApi` (filtre `userId`, champ `userId` lu au dépôt), `notificationTargets.test.js` (`USER`)
- [x] 5.2 Implémenter ; GREEN ; commit `feat(documents): support account-owned documents and USER notifications`

## 6. Front — section « Parcours et qualifications »

- [x] 6.1 Tests RED : `qualificationRights.test.js`, `QualificationsSection.test.jsx` (liste, vide, dépôt, suppression confirmée, suspendu sans dépôt, erreurs, jest-axe), `ProfilePage.test.jsx` (formateur oui, stagiaire non), `AccountDetailPage.test.jsx` (chargée oui ; formateur sur la fiche d'un autre : ni section ni requête)
- [x] 6.2 Implémenter `features/qualifications/` et brancher les deux pages ; GREEN ; `npm run check` vert ; commit `feat(qualifications): add formateur "Parcours et qualifications" section`

## 7. Vérification et docs

- [x] 7.1 Back local reconstruit sur la branche (V9 appliquée) ; passage dans Chrome (playwright-core) : le formateur dépose sur `/profile` (1440 et 390 px), la chargée voit « Formateur Dev a ajouté un fichier… » dans l'historique, l'ouvre → `/admin/formateurs/2`, fichier et zone de dépôt visibles, supprime le fichier. **Non vérifiés à la main** (couverts par les tests seulement) : absence d'e-mail dans Mailtrap, dépôt par la chargée, fiche d'un formateur suspendu
- [x] 7.2 `docs/dev/etat-front.md`, `decisions-cv-formateurs.md` (statut), `docs/adac/notes-adac.md` (point 7) ; commit `docs: record formateur qualifications (NOTES-07)`
