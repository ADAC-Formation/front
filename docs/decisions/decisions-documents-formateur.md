# Décisions — espace « Documents » du formateur (NOTES-08, élargie)

Statut : **implémenté le 2026-11-30** (change OpenSpec `2026-11-30-formateur-documents`) — front sur la branche `feature/formateur-documents` ; back sur la branche `feature/formateur-supports` (V10), non poussée, à relire par Charlotte (Q26). Décisions numérotées **K** (lettre libre).
Sources : issue #78 (NOTES-08), `decisions-documents.md` G1 et G18 (« Mes documents » du profil), `decisions-cv-formateurs.md` V1 à V13 (« Parcours et qualifications »).
Demande de Manon (2026-11-30) : le formateur a une tuile « Documents » ; dedans, des onglets : ses documents personnels, et des documents qu'il garde pour les envoyer dans ses formations (pour chacun, « Envoyer » → liste des formations).
Constat de départ : aujourd'hui le formateur voit sur `/profile` « Mes documents » (résumé en lecture seule de ce qu'il a déposé dans ses formations, G18) et « Parcours et qualifications » (fichiers rattachés à son compte, NOTES-07). La page « Gestion » du formateur a les tuiles Formations et Profils ; la tuile Documents (catalogue des types) est réservée à la chargée de formation (G32).

## K1 — La tuile « Documents » du formateur est sur sa page « Gestion »
- Date : 2026-11-30
- **Décision** : le formateur a une tuile « Documents » sur `/admin/gestion`, à côté de Formations et Profils ; elle ouvre une nouvelle page, son espace de documents. La tuile Documents de la chargée de formation (catalogue des types, G32) ne change pas.
- **Pourquoi** : « Gestion » regroupe déjà le travail du formateur sur ses formations ; l'accueil garde ses quatre tuiles.
- **Alternatives écartées** : une tuile sur l'accueil ; une tuile aux deux endroits.

## K2 — Trois onglets ; le profil du formateur perd ses deux sections de documents
- Date : 2026-11-30
- **Décision** : l'espace de documents du formateur a trois onglets : (1) « Parcours et qualifications » (la section de NOTES-07, déplacée de `/profile`) ; (2) les documents qu'il garde pour les envoyer dans ses formations (voir K3 et suivantes) ; (3) « Envoyés dans mes formations » (l'actuel résumé « Mes documents » de G18, en lecture seule). Le `/profile` du formateur ne garde que ses informations, le mot de passe et « Mes données personnelles ». Le stagiaire garde « Mes documents » sur son profil ; la fiche du formateur vue par la chargée (`/admin/formateurs/:id`) garde « Parcours et qualifications ».
- **Pourquoi** : tous les fichiers du formateur au même endroit ; le profil redevient la page du compte.
- **Alternatives écartées** : déplacer seulement « Parcours et qualifications », ou seulement le résumé des envois.

## K3 — Les documents « à envoyer » sont visibles du formateur et de la chargée de formation
- Date : 2026-11-30
- **Décision** : même règle que « Parcours et qualifications » (V3, V4, V13) : le formateur concerné et la chargée de formation listent, téléchargent, déposent et suppriment ; un autre formateur et un stagiaire n'y ont pas accès.
- **Pourquoi** : une seule règle de droits pour tout ce qui est rattaché au compte d'un formateur ; la chargée garde la vue sur ce que ses formateurs préparent.
- **Alternatives écartées** : un espace privé du formateur, que la chargée ne voit qu'une fois le fichier envoyé dans une formation.

## K4 — Back : une colonne `category` sur les documents rattachés à un compte
- Date : 2026-11-30
- **Décision** : migration `V10` : colonne `category` sur `documents` (`QUALIFICATION` ou `LIBRARY`), renseignée pour un document rattaché à un compte et nulle sinon ; les documents de compte existants passent à `QUALIFICATION`. `POST /api/documents` reçoit `category` avec `userId` ; `GET /api/documents?userId=` filtre par `category` ; `DocumentResponse` porte `category`. Les règles de V5 à V8 (formateurs seulement, compte suspendu, formats, taille) valent pour les deux catégories. Changement de schéma (D66, cas 3) décidé par Manon : fait sur une branche du back, relu par Charlotte.
- **Pourquoi** : reprend le rattachement au compte de V5 et tous ses droits, sans dupliquer dépôt, téléchargement et suppression.
- **Alternatives écartées** : une table et des endpoints à part pour la bibliothèque.
- **À préciser (plan)** : `category` absent au dépôt (valeur par défaut `QUALIFICATION` pour ne pas casser le front actuel, ou `400`) — à trancher au plan, sans effet sur l'utilisateur.

## K5 — « Envoyer » crée une copie indépendante dans la formation
- Date : 2026-11-30
- **Décision** : envoyer un document « à envoyer » dans une formation crée, côté back, un **nouveau document** de la formation (même fichier, même nom ; déposé par le formateur). Supprimer ou remplacer le document de la bibliothèque ne touche jamais aux copies envoyées ; un même document peut être envoyé dans plusieurs formations. La copie suit toutes les règles d'un dépôt sur une formation (droits de `tech.md` §6, notification `DOCUMENT_UPLOADED` aux inscrits et son e-mail, M2).
- **Pourquoi** : ce que les stagiaires ont reçu ne doit pas disparaître quand le formateur range sa bibliothèque.
- **Alternatives écartées** : un lien vers le fichier de la bibliothèque (le supprimer l'enlèverait de toutes les formations).
- **À préciser (plan)** : copie faite par un endpoint du back (recommandé : pas d'aller-retour du fichier par le navigateur, droits vérifiés au même endroit) plutôt que téléchargement puis nouveau dépôt par le front.

## K6 — Envoyer dans plusieurs formations à la fois, parmi ses formations non archivées
- Date : 2026-11-30
- **Décision** : « Envoyer » ouvre une boîte de dialogue qui liste, en cases à cocher, les formations non archivées dont le formateur est le formateur (`formation.formateur.id` = lui, la règle de dépôt de `tech.md` §6). Un envoi vaut pour toutes les formations cochées ; un récapitulatif dit où l'envoi a réussi et où il a échoué (même présentation que les inscriptions, J4). Sans formation possible, la boîte le dit et n'offre aucune case.
- **Pourquoi** : un même support sert souvent à plusieurs sessions ; aucune action sur une formation archivée (même règle que J7).
- **Alternatives écartées** : une seule formation par envoi ; les formations archivées dans la liste.

## K7 — La chargée de formation envoie aussi depuis la fiche du formateur
- Date : 2026-11-30
- **Décision** : sur `/admin/formateurs/:id`, la chargée de formation voit les documents « à envoyer » du formateur (K3) avec le même bouton « Envoyer » ; la boîte liste les formations non archivées **de ce formateur** (K6). La copie est déposée par la chargée (elle apparaît comme auteur).
- **Pourquoi** : elle prépare souvent les sessions à la place du formateur ; mêmes gestes sur les deux pages.
- **Alternatives écartées** : la fiche en consultation et gestion seulement, sans « Envoyer » (elle déposerait le fichier à la main dans chaque formation).

## K8 — Aucune notification quand un document « à envoyer » est ajouté
- Date : 2026-11-30
- **Décision** : un dépôt dans la bibliothèque (par le formateur ou la chargée) ne crée aucune notification. Seul l'envoi dans une formation notifie, les inscrits de cette formation (K5). La notification `QUALIFICATION_UPLOADED` (V9) reste réservée à la catégorie `QUALIFICATION`.
- **Pourquoi** : la bibliothèque est un travail de préparation ; la chargée la consulte sur la fiche quand elle veut.
- **Alternatives écartées** : une notification dans la cloche de la chargée, sans e-mail, comme V9.

## K9 — Libellés
- Date : 2026-11-30
- **Décision** : tuile « Documents » ; page « Mes documents » ; onglets « Parcours et qualifications », « Supports à envoyer », « Envoyés dans mes formations » ; bouton « Envoyer ». Sur la fiche du formateur vue par la chargée de formation : section « Supports à envoyer », à côté de « Parcours et qualifications ».
- **Pourquoi** : « supports » dit ce que le formateur y range (supports de cours, fiches) sans le confondre avec ses qualifications.
- **Alternatives écartées** : « Ma bibliothèque » / « Documents envoyés » ; « Mes ressources » / « Envoyés aux stagiaires ».

## K10 — Pas de trace des envois sur un support
- Date : 2026-11-30
- **Décision** : un support à envoyer n'affiche pas les formations où il a déjà été envoyé ; la boîte d'envoi ne marque pas les formations déjà servies. L'onglet « Envoyés dans mes formations » montre ce qui se trouve dans chaque formation.
- **Pourquoi** : les copies restent indépendantes (K5), sans colonne de plus dans le back.
- **Alternatives écartées** : garder la source de chaque copie (`source_document_id`) pour afficher « Envoyé dans : … ». Reporté (idées futures).
