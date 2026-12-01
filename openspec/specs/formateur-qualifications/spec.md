# formateur-qualifications Specification

## Purpose

Permettre de rassembler sur la fiche de chaque formateur les preuves de son parcours et de ses qualifications (CV, diplômes, certificats) pour l'indicateur Qualiopi 21, visibles seulement du formateur concerné et de la chargée de formation.

## Requirements

### Requirement: Fichiers rattachés à un compte formateur
Le back SHALL accepter `userId` comme cible de `POST /api/documents` et de `GET /api/documents`, à la place de `formationId` et `inscriptionId` ; exactement une des trois cibles SHALL être fournie, sinon `400`. Le compte cible SHALL exister (`404` sinon) et être un `ADMIN` (`400` sinon). `DocumentResponse` SHALL porter `userId` (nul pour les autres cibles). Formats et taille sont ceux des autres documents. Les fichiers « Parcours et qualifications » sont ceux de la catégorie `QUALIFICATION`, celle prise quand `category` est absent (voir `formateur-supports`).

#### Scenario: Dépôt par le formateur
- **WHEN** un `ADMIN` d'id 12 envoie un fichier PDF avec `userId=12`
- **THEN** le back répond `201` avec `userId` = 12, `category` = `QUALIFICATION` et `formationId` / `inscriptionId` nuls

#### Scenario: Deux cibles
- **WHEN** un dépôt fournit `userId` et `formationId`
- **THEN** le back répond `400`

#### Scenario: Compte qui n'est pas formateur
- **WHEN** la chargée de formation dépose avec le `userId` d'un stagiaire
- **THEN** le back répond `400`

### Requirement: Droits par rôle
`SUPER_ADMIN` SHALL lister, télécharger, déposer et supprimer sur tout compte formateur. Un `ADMIN` SHALL lister, télécharger, déposer et supprimer seulement sur son propre compte, y compris un fichier déposé par la chargée de formation. Un `ADMIN` sur un autre compte et un `STAGIAIRE` SHALL recevoir `403` pour chacune de ces actions.

#### Scenario: Autre formateur
- **WHEN** un `ADMIN` d'id 12 demande `GET /api/documents?userId=13`
- **THEN** le back répond `403`

#### Scenario: Stagiaire
- **WHEN** un `STAGIAIRE` télécharge un fichier rattaché au compte 12
- **THEN** le back répond `403`

#### Scenario: Le formateur retire un fichier déposé par la chargée
- **WHEN** l'`ADMIN` 12 supprime un fichier de son compte déposé par la chargée de formation
- **THEN** le back répond `204`

### Requirement: Compte suspendu
Un dépôt sur un compte suspendu (inactif après une activation) SHALL être refusé avec `409`. Liste, téléchargement et suppression SHALL rester possibles pour la chargée de formation. Un compte jamais activé SHALL accepter les dépôts.

#### Scenario: Dépôt refusé
- **WHEN** la chargée de formation dépose sur un formateur suspendu
- **THEN** le back répond `409` et rien n'est stocké

#### Scenario: Fichiers conservés
- **WHEN** la chargée de formation liste les fichiers d'un formateur suspendu
- **THEN** le back renvoie ses fichiers

### Requirement: Notification de la chargée de formation, sans e-mail
Quand un formateur dépose un fichier `QUALIFICATION` sur son propre compte, chaque `SUPER_ADMIN` actif SHALL recevoir une notification de type `QUALIFICATION_UPLOADED`, avec `entityType = USER`, `entityId` = id du formateur, et le contenu « <Prénom> <Nom> a ajouté un fichier à son parcours et ses qualifications ». Aucune notification de ce type SHALL partir par e-mail. Un dépôt de la chargée de formation et un dépôt de support (`LIBRARY`) SHALL NOT créer de notification.

#### Scenario: Dépôt du formateur
- **WHEN** l'`ADMIN` Jeanne Martin dépose un fichier sur son compte
- **THEN** la chargée de formation active reçoit dans la cloche « Jeanne Martin a ajouté un fichier à son parcours et ses qualifications » et aucun e-mail n'est envoyé

#### Scenario: Dépôt de la chargée
- **WHEN** la chargée de formation dépose sur le compte d'un formateur
- **THEN** aucune notification n'est créée

#### Scenario: Dépôt d'un support
- **WHEN** l'`ADMIN` Jeanne Martin dépose un support (`LIBRARY`) sur son compte
- **THEN** aucune notification n'est créée

### Requirement: Section « Parcours et qualifications »
Le front SHALL afficher une section « Parcours et qualifications » : pour un `ADMIN`, comme premier onglet de « Mes documents » (`/mes-documents`, ses propres fichiers) ; sur `/admin/formateurs/:id`, pour un `SUPER_ADMIN` seulement. Elle SHALL lister les fichiers (nom, type, taille, date, auteur), permettre le téléchargement, la suppression après confirmation, et le dépôt de plusieurs fichiers ; sur un compte suspendu, la zone de dépôt SHALL être absente. Un `ADMIN` qui ouvre la fiche d'un autre formateur SHALL NOT voir la section ni déclencher la requête. Le `/profile` du formateur SHALL NOT l'afficher.

#### Scenario: Profil du formateur
- **WHEN** un `ADMIN` ouvre `/profile`
- **THEN** la section « Parcours et qualifications » n'y est plus affichée

#### Scenario: Onglet du formateur
- **WHEN** un `ADMIN` ouvre `/mes-documents`
- **THEN** l'onglet « Parcours et qualifications » liste ses fichiers et propose le dépôt

#### Scenario: Fiche vue par la chargée
- **WHEN** un `SUPER_ADMIN` ouvre la fiche d'un formateur actif
- **THEN** la section est affichée avec la zone de dépôt

#### Scenario: Formateur suspendu
- **WHEN** un `SUPER_ADMIN` ouvre la fiche d'un formateur suspendu
- **THEN** la section liste les fichiers sans zone de dépôt

#### Scenario: Autre formateur
- **WHEN** un `ADMIN` ouvre la fiche d'un autre formateur
- **THEN** la section n'est pas affichée et aucune requête `?userId=` n'est envoyée

#### Scenario: Aucun fichier
- **WHEN** le formateur n'a aucun fichier
- **THEN** la section affiche « Aucun fichier pour le moment »

