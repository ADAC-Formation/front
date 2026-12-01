# formateur-documents-page Specification

## Purpose

Regrouper tous les fichiers du formateur sur une seule page, « Mes documents », ouverte depuis sa page « Gestion » : ses qualifications, ses supports à envoyer et ce qu'il a déposé dans ses formations ; son profil redevient la page de son compte.

## Requirements

### Requirement: Tuile et route « Mes documents » du formateur
La page « Gestion » SHALL afficher à un `ADMIN` une tuile « Documents » dont le lien « Mes documents » mène à `/mes-documents`. La route `/mes-documents` SHALL être réservée à l'`ADMIN`. Un `SUPER_ADMIN` et un `STAGIAIRE` SHALL être renvoyés comme sur les autres pages réservées. Le plan du site SHALL proposer « Mes documents » à l'`ADMIN` seulement.

#### Scenario: Gestion du formateur
- **WHEN** un `ADMIN` ouvre la page Gestion
- **THEN** il voit les tuiles Formations, Profils et Documents, et le lien « Mes documents » mène à `/mes-documents`

#### Scenario: Chargée de formation
- **WHEN** un `SUPER_ADMIN` tente d'ouvrir `/mes-documents`
- **THEN** l'adresse est refusée comme les autres pages réservées

#### Scenario: Plan du site
- **WHEN** un `ADMIN` ouvre `/plan-du-site`
- **THEN** le lien « Mes documents » est listé ; il ne l'est pas pour un `SUPER_ADMIN` ni pour un `STAGIAIRE`

### Requirement: Page « Mes documents » en trois onglets
La page `/mes-documents` SHALL avoir le titre « Mes documents », un bouton de retour vers la page Gestion et trois onglets, dans cet ordre : « Parcours et qualifications » (ses fichiers `QUALIFICATION`), « Supports à envoyer » (ses supports, voir `formateur-supports`) et « Envoyés dans mes formations » (le résumé, en lecture seule, de ce qu'il a déposé dans ses formations, chacun avec un lien vers sa formation). Le premier onglet SHALL être ouvert à l'arrivée. La page SHALL passer jest-axe et ne pas déborder horizontalement sur mobile.

#### Scenario: Arrivée sur la page
- **WHEN** un `ADMIN` ouvre `/mes-documents`
- **THEN** il voit « Mes documents » et les trois onglets, et « Parcours et qualifications » est ouvert

#### Scenario: Envois dans les formations
- **WHEN** il ouvre « Envoyés dans mes formations »
- **THEN** il voit ses dépôts dans ses formations, le plus récent d'abord, chacun avec un lien vers sa formation et sans action de dépôt ni de suppression

### Requirement: Profil du formateur sans documents
Le `/profile` d'un `ADMIN` SHALL afficher ses informations, le changement de mot de passe et « Mes données personnelles », sans section « Mes documents » ni « Parcours et qualifications », et SHALL NOT appeler `/documents`. Le profil du `STAGIAIRE` SHALL garder son résumé « Mes documents ».

#### Scenario: Profil du formateur
- **WHEN** un `ADMIN` ouvre `/profile`
- **THEN** aucune section de documents n'est affichée et aucun appel à `/documents` n'est émis

#### Scenario: Profil du stagiaire
- **WHEN** un `STAGIAIRE` ouvre `/profile`
- **THEN** son résumé « Mes documents » est toujours affiché
