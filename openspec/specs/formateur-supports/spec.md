# formateur-supports Specification

## Purpose

Permettre au formateur de garder sur son compte les supports qu'il réutilise d'une session à l'autre et de les envoyer, en copie, dans ses formations ; la chargée de formation voit et gère ces supports, et peut aussi les envoyer.

## Requirements

### Requirement: Catégorie des fichiers rattachés à un compte
Le back SHALL ranger chaque document rattaché à un compte formateur dans une catégorie : `QUALIFICATION` (« Parcours et qualifications ») ou `LIBRARY` (« Supports à envoyer »). `POST /api/documents` et `GET /api/documents` SHALL accepter `category` avec `userId`. S'il est absent, c'est `QUALIFICATION`. Une valeur inconnue SHALL donner `400`, et `category` avec `formationId` ou `inscriptionId` aussi. `DocumentResponse` SHALL porter `category` (nul pour un document de formation ou d'inscription). Les documents de compte qui existent avant ce changement SHALL être `QUALIFICATION`.

#### Scenario: Dépôt d'un support
- **WHEN** un `ADMIN` d'id 12 dépose un fichier avec `userId=12` et `category=LIBRARY`
- **THEN** le back répond `201` avec `userId` = 12 et `category` = `LIBRARY`

#### Scenario: Liste filtrée
- **WHEN** l'`ADMIN` 12 a un CV et un support, et demande `GET /api/documents?userId=12&category=LIBRARY`
- **THEN** seul le support est renvoyé

#### Scenario: Catégorie absente
- **WHEN** un appel `GET /api/documents?userId=12` arrive sans `category`
- **THEN** seuls les fichiers `QUALIFICATION` sont renvoyés, comme avant ce changement

#### Scenario: Catégorie sur une formation
- **WHEN** un dépôt fournit `formationId` et `category=LIBRARY`
- **THEN** le back répond `400`

### Requirement: Droits sur les supports
Les supports (`LIBRARY`) SHALL suivre les droits des fichiers de compte : un `SUPER_ADMIN` SHALL lister, télécharger, déposer et supprimer sur tout compte formateur ; un `ADMIN` SHALL le faire seulement sur son propre compte, y compris pour un support déposé par la chargée de formation ; un autre `ADMIN` et un `STAGIAIRE` SHALL recevoir `403`. Un dépôt sur un compte suspendu SHALL être refusé avec `409`. Un dépôt de support SHALL NOT créer de notification.

#### Scenario: Autre formateur
- **WHEN** un `ADMIN` d'id 12 demande `GET /api/documents?userId=13&category=LIBRARY`
- **THEN** le back répond `403`

#### Scenario: Aucune notification
- **WHEN** l'`ADMIN` 12 dépose un support sur son compte
- **THEN** aucune notification n'est créée

### Requirement: Envoi d'un support dans une formation
`POST /api/documents/{id}/copies` avec `{ formationId }` SHALL créer dans la formation un nouveau document : même fichier, même nom, déposé par l'appelant. La réponse SHALL être `201` avec le `DocumentResponse` de la copie. La copie SHALL être indépendante : supprimer le support ne la touche pas, et un support peut être copié dans plusieurs formations. La source SHALL être un support (`LIBRARY`), sinon `400`. L'appelant SHALL avoir le droit de lire le support (`403` sinon) et de déposer dans la formation selon `tech.md` §6 : un `ADMIN` seulement sur ses formations, un `SUPER_ADMIN` sur toutes (`403` sinon). Une formation archivée SHALL donner `409`. Un document ou une formation inconnus SHALL donner `404`. La copie SHALL notifier les inscrits comme un dépôt sur la formation (`DOCUMENT_UPLOADED`, avec son e-mail).

#### Scenario: Envoi par le formateur
- **WHEN** l'`ADMIN` 12 copie son support 40 dans la formation 7 dont il est le formateur
- **THEN** le back répond `201` avec un nouveau document `formationId` = 7, `uploadedBy` = 12, et les inscrits de la formation 7 sont notifiés

#### Scenario: Formation d'un autre formateur
- **WHEN** l'`ADMIN` 12 copie son support dans une formation dont il n'est pas le formateur
- **THEN** le back répond `403` et rien n'est créé

#### Scenario: Formation archivée
- **WHEN** la copie vise une formation archivée
- **THEN** le back répond `409`

#### Scenario: Source qui n'est pas un support
- **WHEN** la source est un CV (`QUALIFICATION`) ou un document de formation
- **THEN** le back répond `400`

#### Scenario: Copie indépendante
- **WHEN** le support 40 a été copié dans la formation 7, puis le formateur supprime le support 40
- **THEN** la copie reste dans la formation 7

### Requirement: Section « Supports à envoyer »
Le front SHALL afficher la section « Supports à envoyer » à l'`ADMIN` pour son propre compte (onglet de « Mes documents ») et au `SUPER_ADMIN` sur `/admin/formateurs/:id`. Un `ADMIN` sur la fiche d'un autre formateur et un `STAGIAIRE` SHALL NOT la voir, et aucune requête SHALL partir. Elle SHALL lister les supports (nom, type, taille, date, auteur), permettre le téléchargement, la suppression après confirmation et le dépôt de plusieurs fichiers. Sans support, elle SHALL afficher « Aucun support pour le moment ». Sur un compte suspendu, la zone de dépôt SHALL être absente.

#### Scenario: Onglet du formateur
- **WHEN** un `ADMIN` ouvre l'onglet « Supports à envoyer »
- **THEN** ses supports sont listés avec la zone de dépôt et, pour chacun, « Télécharger », « Supprimer » et « Envoyer »

#### Scenario: Fiche vue par la chargée
- **WHEN** un `SUPER_ADMIN` ouvre la fiche d'un formateur
- **THEN** la section « Supports à envoyer » est affichée, à côté de « Parcours et qualifications »

#### Scenario: Autre formateur
- **WHEN** un `ADMIN` ouvre la fiche d'un autre formateur
- **THEN** la section n'est pas affichée et aucune requête `?userId=` n'est envoyée

### Requirement: Boîte « Envoyer »
« Envoyer » sur un support SHALL ouvrir une boîte de dialogue. Elle liste en cases à cocher les formations non archivées dont le formateur propriétaire du support est le formateur : celles de l'appelant pour un `ADMIN`, celles du formateur de la fiche pour un `SUPER_ADMIN`. La validation SHALL envoyer une copie par formation cochée. Un récapitulatif SHALL ensuite nommer les formations où l'envoi a réussi et, pour chaque échec, la formation et le message du back. Sans formation possible, la boîte SHALL l'indiquer sans case à cocher. La validation SHALL être impossible sans formation cochée.

#### Scenario: Envoi dans deux formations
- **WHEN** le formateur coche deux formations et valide
- **THEN** deux copies sont demandées et le récapitulatif nomme les deux formations

#### Scenario: Échec partiel
- **WHEN** une des deux copies répond `409`
- **THEN** le récapitulatif nomme la formation réussie, puis la formation en échec avec le message du back

#### Scenario: Aucune formation
- **WHEN** le formateur n'a aucune formation non archivée
- **THEN** la boîte affiche « Aucune formation active pour ce formateur » et aucune case à cocher

#### Scenario: Formations du formateur de la fiche
- **WHEN** la chargée de formation ouvre « Envoyer » sur la fiche du formateur 12
- **THEN** seules les formations non archivées du formateur 12 sont proposées

#### Scenario: Accessibilité
- **WHEN** la boîte est ouverte et soumise à jest-axe
- **THEN** aucune violation n'est signalée et le focus revient sur « Envoyer » à la fermeture
