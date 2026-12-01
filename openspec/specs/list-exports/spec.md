# list-exports Specification

## Purpose

Export Excel des listes de formations, de stagiaires et de formateurs par la chargée de formation : un bouton « Télécharger » relit toute la liste et produit un fichier .xlsx d'une feuille, côté front uniquement (NOTES-24, NOTES-27).

## Requirements

### Requirement: Bouton d'export selon le rôle
La liste des formations (`/formations`, `/admin/formations`), des stagiaires (`/admin/stagiaires`) et des formateurs (`/admin/formateurs`) SHALL afficher un bouton « Télécharger » dans son en-tête pour `SUPER_ADMIN`. Pour `ADMIN` et `STAGIAIRE`, le bouton NE SHALL PAS exister.

#### Scenario: Chargée de formation
- **WHEN** un `SUPER_ADMIN` ouvre la liste des formations, des stagiaires ou des formateurs
- **THEN** le bouton « Télécharger » est présent

#### Scenario: Formateur et stagiaire
- **WHEN** un `ADMIN` ouvre l'une de ces listes, ou un `STAGIAIRE` la liste de ses formations
- **THEN** aucun bouton « Télécharger » n'est affiché

### Requirement: Toutes les lignes, données relues au clic
Au clic, le front SHALL relire toute la liste sans filtre (`GET /formations` sans `status`, `GET /users/{type}` sans `active`) et SHALL écrire une ligne par formation ou par compte, quels que soient la recherche, les filtres et le tri affichés (E2). Les formations SHALL être triées par date de début, les comptes par nom puis prénom.

#### Scenario: Filtre « Archivées » affiché
- **WHEN** la chargée de formation filtre sur « Archivées » puis clique sur « Télécharger »
- **THEN** le fichier contient aussi les formations actives

#### Scenario: Recherche en cours sur les stagiaires
- **WHEN** une recherche ne laisse qu'un stagiaire à l'écran
- **THEN** le fichier contient tous les stagiaires, suspendus et jamais activés compris

### Requirement: Colonnes du fichier des formations
Le fichier des formations SHALL avoir une feuille « Formations » aux colonnes Intitulé, Catégorie, Début, Fin, Modalité, Statut, Formateur, Inscrits (E3). Début et Fin SHALL être des dates Excel au format `jj/mm/aaaa`, sans décalage de fuseau ; Modalité SHALL utiliser les libellés de l'écran (« Distanciel » pour `VISIO`) ; Statut SHALL valoir « Active » ou « Archivée » ; Inscrits SHALL être un nombre. Une catégorie ou un formateur absent SHALL donner une cellule vide.

#### Scenario: Formation en distanciel
- **WHEN** une formation `VISIO` du 2026-02-02 au 2026-02-03 est exportée
- **THEN** sa ligne porte « Distanciel » et les dates 02/02/2026 et 03/02/2026

### Requirement: Colonnes du fichier des comptes
Le fichier des stagiaires ou des formateurs SHALL avoir une feuille « Stagiaires » ou « Formateurs » aux colonnes Nom, Prénom, E-mail, Statut du compte, Créé le, Formations (E3). Statut du compte SHALL reprendre les libellés de la liste (« Actif », « Suspendu », « Jamais activé »). Formations SHALL lister les intitulés par ordre alphabétique, séparés par « ; », avec « (archivée) » après une formation archivée, et SHALL être vide sans formation.

#### Scenario: Stagiaire inscrit à deux formations
- **WHEN** un stagiaire est inscrit à « Premiers secours PSC1 » et à « Gestes et postures » (archivée)
- **THEN** sa cellule Formations vaut « Gestes et postures (archivée) ; Premiers secours PSC1 »

#### Scenario: Formateur
- **WHEN** la liste des formateurs est exportée
- **THEN** la cellule Formations de chaque formateur liste les formations dont il est le formateur dans `GET /formations`, et aucun `GET /users/{id}/inscriptions` n'est émis

### Requirement: Inscriptions des stagiaires, quatre requêtes à la fois, tout ou rien
Pour l'export des stagiaires, le front SHALL appeler `GET /users/{id}/inscriptions` pour chaque stagiaire, avec quatre requêtes en cours au plus (E4). Si une requête échoue, aucun fichier NE SHALL être produit et un message d'erreur SHALL s'afficher sous l'en-tête.

#### Scenario: Une requête échoue
- **WHEN** `GET /users/{id}/inscriptions` répond `500` pour un stagiaire
- **THEN** aucun fichier n'est écrit et le message « Le fichier n'a pas pu être préparé. Réessayez. » s'affiche

### Requirement: État du bouton et nom du fichier
Pendant la préparation, le bouton SHALL être désactivé et afficher « Préparation du fichier… » ; il SHALL redevenir « Télécharger » ensuite, en succès comme en erreur. Le fichier SHALL s'appeler `formations-AAAA-MM-JJ.xlsx`, `stagiaires-AAAA-MM-JJ.xlsx` ou `formateurs-AAAA-MM-JJ.xlsx` (date locale du jour). Un nouvel essai réussi SHALL effacer le message d'erreur.

#### Scenario: Téléchargement réussi
- **WHEN** la chargée de formation clique le 2026-11-28 sur le bouton de la liste des formations
- **THEN** un fichier `formations-2026-11-28.xlsx` est écrit et le bouton redevient actif

#### Scenario: Accessibilité
- **WHEN** la page est rendue, bouton présent
- **THEN** jest-axe ne relève aucune violation
