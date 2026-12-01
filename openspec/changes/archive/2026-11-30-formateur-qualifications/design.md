# Design

## Context

Voir `proposal.md` et `docs/decisions/decisions-cv-formateurs.md` (V1–V12). État actuel qui contraint l'approche :

- **Back – documents** : `DocumentServiceImpl` valide « exactement une cible » (formation ou inscription), vérifie le fichier (`FileValidator`), envoie à Supabase sous `formations/<id>/…` ou `inscriptions/<id>/…`, enregistre, puis notifie. `downloadDocument` suppose qu'un document sans formation a une inscription ; `deleteDocument` autorise la chargée sur tout et les autres sur leurs propres envois, et refuse sur une formation archivée.
- **Back – schéma** : `documents.chk_documents_exactly_one_target` (V1) accepte formation XOR inscription.
- **Back – notifications** : `NotificationServiceImpl.notify` enregistre puis envoie un e-mail après commit (M2, M4, M11) ; `pathFor` fait un `switch` sur `EntityType` (`FORMATION`, `MESSAGE`).
- **Back – suspension** : « suspendu » = inactif après une activation (`ActivationService.hasEverActivated`).
- **Front – documents** : `api.js` et `hooks.js` connaissent deux cibles ; `DocumentDropzone`, `DocumentList`, `UploadNotices`, `ConfirmDialog` sont réutilisables tels quels.
- **Front – notifications** : `notificationTargets.js` est le seul endroit qui connaît `entityType`.

## Goals / Non-Goals

**Goals :** réutiliser tout le circuit des fichiers (validation, stockage, téléchargement, composants) ; aucun changement de comportement pour les cibles existantes ; droits vérifiés par le back, affichés à l'identique par le front (G2).

**Non-Goals :** pas de créneaux typés ; pas de type de document lié ; pas d'historique de versions ; pas de suppression automatique.

## Decisions

### D-1 — Troisième cible `owner` sur `Document` (V5)
`owner_user_id BIGINT REFERENCES users(id)`, index, et la contrainte remplacée par « exactement une des trois colonnes non nulle » (`num_nonnulls(formation_id, inscription_id, owner_user_id) = 1`). Clé de stockage `users/<id>/<uuid>-<nom>`.

### D-2 — Droits sur un compte cible
| Appelant | Lister / télécharger | Déposer | Supprimer |
|---|---|---|---|
| `SUPER_ADMIN` | tout formateur | tout formateur non suspendu | tout fichier |
| `ADMIN` | son propre compte | son propre compte | tout fichier de son propre compte |
| `ADMIN` sur un autre compte, `STAGIAIRE` | `403` | `403` | `403` |

Cible inconnue : `404 « Utilisateur introuvable »`. Cible qui n'est pas `ADMIN` : `400` au dépôt et à la liste (V6). Le formateur supprime aussi un fichier déposé par la chargée sur son compte : c'est son dossier (V3) ; la règle « ses propres envois » reste celle des formations et inscriptions.

### D-3 — Compte suspendu (V7)
Dépôt refusé `409 « Le compte est suspendu : aucun nouveau fichier ne peut être déposé »` ; liste, téléchargement et suppression restent permis à la chargée. Un compte jamais activé accepte les dépôts (la chargée peut préparer le dossier).

### D-4 — Notification sans e-mail (V9, V11)
`NotificationType.QUALIFICATION_UPLOADED` porte un indicateur `sendsEmail = false` ; les autres types gardent `true`. `notify` n'appelle l'e-mail que si `type.sendsEmail()`. `EntityType.USER`, `entityId` = id du formateur ; `pathFor(USER, id)` = `/admin/formateurs/<id>`. Destinataires : chaque `SUPER_ADMIN` actif ; seulement quand l'appelant est le formateur propriétaire. Contenu : « <Prénom> <Nom> a ajouté un fichier à son parcours et ses qualifications ». Un échec de notification n'annule pas le dépôt (même règle que les autres dépôts).

### D-5 — Front : `features/qualifications/`
`QualificationsSection({ owner, className })` : titre « Parcours et qualifications », phrase d'aide, zone de dépôt si `canUploadQualification(user, owner)`, liste (`DocumentList`), suppression confirmée (`ConfirmDialog`), messages (`UploadNotices`). Règles sans rendu dans `qualificationRights.js`. La cible `{ userId }` est ajoutée à `documents/api.js` (`assertTarget` : exactement une des trois) et à `documentsKey` (`['documents', 'user', userId]`).

### D-6 — Où la section apparaît (V10)
`ProfilePage` : rôle `ADMIN`, `owner = user`. `AccountDetailPage` : `kind === 'formateurs'` et utilisateur `SUPER_ADMIN`, `owner = account` (le statut du compte décide de la zone de dépôt).

### D-7 — Cloche
`notificationTargets.js` : `USER` → `{ kind: 'account', label: 'Formateur', path: /admin/formateurs/<id> }`, icône de l'utilisateur.

## Risks / Trade-offs

- **Un `switch` existant oublie la nouvelle cible** → couvert par des tests de téléchargement et suppression sur un document de compte, et par le `switch` exhaustif de `pathFor` (erreur de compilation).
- **Migration sur une base qui a des documents** → la nouvelle contrainte est vraie pour toute ligne existante (une seule des deux anciennes colonnes est remplie, la nouvelle est nulle).

## Open Questions

- Durée de conservation des fichiers d'un formateur parti (V7) : ADAC.
