# Design

## Context

Voir proposal.md (Why) et `docs/decisions/decisions-documents-formateur.md` (K1–K10).

État observé (back `dev` `00162f4`, front `dev` `8537353`) :
- Back : `DocumentServiceImpl.uploadDocument(file, formationId, inscriptionId, userId, principal)` choisit une cible parmi trois (`assertExactlyOneTarget`), écrit le fichier via `StorageService.upload(MultipartFile, path, contentType)` (Supabase, REST), enregistre `Document`, puis notifie : `notifyChargeesOfQualification` pour un compte, `notifyTargets` (inscrits, `DOCUMENT_UPLOADED`) pour une formation ou une inscription. `StorageService` sait aussi `download(path)` et `delete(path)`. La contrainte `chk_documents_exactly_one_target` (V9) porte sur `formation_id`, `inscription_id`, `owner_user_id`.
- Front : `features/documents/api.js` (`targetParams` : exactement une cible), `hooks.js` (`useDocuments(target)` avec la clé `documentsKey(target)`, `useUploadDocuments(target)`, `useMyDocuments(formations, user)`). `QualificationsSection` (`features/qualifications/`) est rendue sur `/profile` (formateur) et sur `AccountDetailPage` (chargée). `DocumentsSummary` est rendu sur `/profile` (stagiaire et formateur). `FormationPicker` (cases à cocher, formations `ACTIVE`, filtre catégorie, J3, J12) et `enrollmentSummary` (J4) servent aux inscriptions. `Tabs` (molecule) sert au détail d'une formation (G34). `ManagementMenu` donne au formateur Formations et Profils.

## Goals / Non-Goals

**Goals :**
- Réutiliser le rattachement au compte de V9 (droits, suspension, stockage) pour les supports, avec un seul champ de plus.
- Faire la copie côté back : pas d'aller-retour du fichier par le navigateur, droits vérifiés au même endroit qu'un dépôt.
- Garder le front actuel compatible pendant la relecture du back : sans `category`, rien ne change.

**Non-Goals :**
- Lier une copie à sa source (K10).
- Copier vers une inscription.
- Factoriser `QualificationsSection` et la nouvelle section en un composant générique au-delà de ce qui est partagé aujourd'hui (voir D-6).

## Decisions

### D-1 — `category` : colonne nullable, défaut `QUALIFICATION` côté service
Migration `V10__add_document_category.sql` : `ALTER TABLE documents ADD COLUMN category VARCHAR(20)` ; `UPDATE documents SET category = 'QUALIFICATION' WHERE owner_user_id IS NOT NULL` ; contrainte `CHECK ((owner_user_id IS NULL) = (category IS NULL))` et `CHECK (category IN ('QUALIFICATION','LIBRARY'))`. Énumération `DocumentCategory`, `@Enumerated(STRING)`. Le service prend `QUALIFICATION` si `category` est absent avec `userId`, et refuse `category` avec une autre cible (`400`). `GET ?userId=` filtre par catégorie (`findAllByOwnerAndCategory`).
*Pourquoi* : le front actuel (`QualificationsSection` sans `category`) reste juste avant et après le merge du back.
*Alternative écartée* : `category` obligatoire (`400` sinon) : casse le front déployé tant qu'il n'est pas mis à jour.

### D-2 — Copie : `POST /api/documents/{id}/copies` `{ formationId }`, une formation par appel
Corps JSON `CopyDocumentRequest { @NotNull Long formationId }`. Service `copyToFormation(id, formationId, principal)` : charge la source (`404`), vérifie `category == LIBRARY` (`400` « Seul un support peut être envoyé dans une formation »), vérifie la lecture du compte source (règle de `assertCanAccessAccount`, `403`), charge la formation (`404`), applique `assertCanUploadToFormation` (`403`) et `assertNotArchived` (`409`). Il lit les octets (`storageService.download(source.storagePath)`) et les écrit sous `formations/{formationId}/{uuid}-{nom}` par une nouvelle surcharge `StorageService.upload(byte[] content, String path, String contentType)`. Puis il enregistre le `Document` (même `fileName`, `fileSize`, `mimeType` ; `uploadedBy` = appelant ; cible formation), avec le même nettoyage du fichier si l'enregistrement échoue, et appelle `notifyTargets`. Le compte suspendu ne bloque pas une copie : elle crée un document de formation, pas de compte.
*Pourquoi une formation par appel* : même modèle que les inscriptions (J4) : le front agrège réussites et échecs par formation, et chaque refus garde son code HTTP.
*Alternative écartée* : `{ formationIds: [] }` en un appel (réponse multi-statut à inventer) ; téléchargement puis nouveau dépôt par le front (deux transferts, et le fichier passe par le navigateur).

### D-3 — Surcharge `upload(byte[])` plutôt qu'une copie Supabase
`StorageServiceImpl.upload(MultipartFile…)` délègue à la nouvelle surcharge `upload(byte[]…)`, qui fait le `POST` actuel.
*Pourquoi* : aucun nouvel appel à l'API Supabase à vérifier ; tailles limitées par `FileValidator` (même plafond que les dépôts).
*Alternative écartée* : `POST /storage/v1/object/copy` de Supabase : plus rapide, mais un appel non utilisé jusqu'ici, à valider sur la vraie instance.

### D-4 — Front : la cible porte la catégorie
`targetParams` accepte `{ userId, category }` et rejette `category` sans `userId` (`TypeError`, comme deux cibles). `documentsKey(target)` inclut la catégorie : les deux listes d'un compte ont des clés distinctes. `QualificationsSection` passe `{ userId, category: 'QUALIFICATION' }` (explicite, même résultat). Nouvel appel `copyDocument(id, formationId)` et hook `useSendSupport(support)` : `mutateAsync` en série sur les formations cochées, retour `{ sent: [formation], failed: [{ formation, message }] }`, puis invalidation des `documents` de chaque formation réussie.

### D-5 — Front : nouveau dossier `features/supports/`
- `supportRights.js` : `canManageSupports` et `canUploadSupport` réexportent les règles de `qualificationRights.js` (K3 : mêmes droits), `canSendSupport(user, owner)` = `canManageSupports` (formateur propriétaire ou chargée).
- `components/SupportsSection.jsx` : liste, dépôt, suppression confirmée (même structure que `QualificationsSection`), et l'action « Envoyer » par ligne.
- `components/SendSupportDialog.jsx` : `<dialog>` modal (même socle que `ConfirmDialog`). Il contient `FormationPicker` avec un nouveau prop `formateurId` (filtre `formation.formateur?.id === formateurId`) et le texte vide « Aucune formation active pour ce formateur ». Le récapitulatif s'affiche dans la boîte (`role="status"`), avec un texte construit sur le modèle d'`enrollmentSummary` : « Envoyé dans : … » / « Envoi impossible : X (message) ; … ». Le focus revient sur le bouton « Envoyer » de la ligne.
- `pages/FormateurDocumentsPage.jsx` : `PageShell`, `BackButton to="/admin/gestion"`, `h1` « Mes documents », `Tabs` à trois onglets : `QualificationsSection owner={user}`, `SupportsSection owner={user}`, `DocumentsSummary user={user}` (titre interne masqué de façon accessible ou retiré selon `Tabs`, à aligner sur le détail d'une formation).
`DocumentList` gagne un prop optionnel `renderActions(document)` pour l'action « Envoyer », sans changer ses autres appelants.

### D-6 — Deux sections sœurs plutôt qu'un composant générique
`SupportsSection` et `QualificationsSection` partagent dropzone, liste et notices déjà factorisés dans `features/documents/components`. Elles diffèrent par le titre, le texte vide, la catégorie et l'envoi. Un composant générique ajouterait des props de configuration pour deux usages seulement. Si un troisième usage arrive, on factorisera.

### D-7 — Route, tuile, plan du site, profil
`router.jsx` : `{ path: "mes-documents", ...titled("Mes documents"), ...lazyPage(...) }` sous un nouveau `RequireRole roles={[ROLES.ADMIN]}`. `ManagementMenu` : pour le formateur seulement, une tuile `{ label: "Documents", icon: <FileText />, color: "var(--color-pink)", listLabel: "Mes documents", listPath: "/mes-documents" }`. `SiteMapPage` : « Mes documents » pour l'`ADMIN`. `ProfilePage` : `DocumentsSummary` pour le `STAGIAIRE` seulement, plus de `QualificationsSection`. Le texte `COPY[ADMIN].whereToUpload` de `DocumentsSummary` reste juste (« depuis la page de chaque formation »).

## Risks / Trade-offs

- [Copie de gros fichiers en mémoire] → même plafond que les dépôts (`FileValidator`), déjà chargés en mémoire par `upload` aujourd'hui.
- [Fichier écrit mais `Document` non enregistré] → même nettoyage `storageService.delete(path)` que le dépôt.
- [La chargée envoie le support d'un formateur dans une formation d'un autre formateur] → le back le permet (elle dépose partout) ; le front ne propose que les formations du formateur (K7).
- [Liste des formations pour le formateur] → `GET /formations` lui renvoie ses formations ; le filtre `formateurId` est sans effet pour lui mais protège le cas D46 (toutes les formations visibles côté client).
- [Changement de schéma] → migration additive ; la mise à jour ne touche que les lignes de compte (créées depuis V9, peu nombreuses). Relue par Charlotte (Q26).

## Migration Plan

1. Back sur `feature/formateur-supports`, PR vers `dev`, relue et mergée par Charlotte. Le front actuel reste juste grâce à D-1.
2. Front sur `dev` une fois le back local reconstruit depuis la branche. À pousser seulement sur demande de Manon, après le merge du back.
Retour arrière : la colonne est nullable et ignorée par l'ancien code ; un retour au front précédent n'affiche plus les supports, sans rien casser.

## Open Questions

Aucune qui change ce qui est construit. Les libellés du lien de la tuile (« Mes documents ») et du texte vide de la boîte (« Aucune formation active pour ce formateur ») suivent K9 et J3. Manon pourra les ajuster à la relecture.
