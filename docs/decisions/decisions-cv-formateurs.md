# Décisions — CV des formateurs (NOTES-07, indicateur Qualiopi 21)

Statut : **implémenté le 2026-11-30** (change OpenSpec `2026-11-30-formateur-qualifications`) — front sur `feature/formateur-qualifications`, back sur `feature/formateur-qualifications` du clone (non poussés). Seule la durée de conservation (V7) attend l'ADAC. Décisions numérotées **V** (C**V**) : C est pris par les catégories.
Sources : `docs/adac/notes-adac.md` §2 point 7, `docs/adac/qualiopi-criteres.md` (ind. 21), `docs/adac/questions-pour-adac.md` B2 (document B13 « Équipe de formatrices », sans réponse de l'ADAC).
Constat de départ : dans le back, un document est rattaché à une formation ou à une inscription, jamais à une personne (`tech.md` §6). Tout modèle de CV demande donc un changement du back, dont un changement de schéma : cas « mis de côté » n° 3 de D66, à valider avec Manon (et Charlotte) avant tout code.

## V1 — Concevoir maintenant, ajuster après la réponse de l'ADAC
- Date : 2026-11-30
- **Décision** : on décide et on construit un modèle simple sans attendre la réponse de l'ADAC à B2 (B13). Si l'ADAC veut s'appuyer sur B13, ce document pourra être déposé comme un fichier ; la question B2 reste ouverte pour les ajustements.
- **Pourquoi** : la demande vient des notes de l'ADAC (point 7) et l'indicateur 21 attend une preuve des compétences des intervenants ; un dépôt de fichier couvre le besoin quel que soit le contenu de B13.
- **Alternatives écartées** : décider maintenant et attendre l'ADAC pour coder ; mettre NOTES-07 de côté.

## V2 — Une section « Parcours et qualifications » : plusieurs fichiers, sans type
- Date : 2026-11-30
- **Décision** : la fiche d'un formateur porte une section « Parcours et qualifications » : le CV et, au besoin, diplômes et certificats, plusieurs fichiers, sans type ni libellé imposé (le nom du fichier suffit).
- **Pourquoi** : couvre l'indicateur 21 (« parcours, qualifications (CV, diplômes) ») avec le moins de structure ; le dépôt multiple existe déjà côté front (G4).
- **Alternatives écartées** : un seul fichier (CV) ; des créneaux nommés comme la checklist des documents (G19+), plus lourds à construire sans besoin exprimé.

## V3 — Le formateur et la chargée de formation déposent et suppriment
- Date : 2026-11-30
- **Décision** : le formateur gère ses propres fichiers depuis `/profile` ; la chargée de formation peut aussi en ajouter et en supprimer depuis la fiche du formateur (`/admin/formateurs/:id`), par exemple si elle détient la copie de B13.
- **Pourquoi** : le formateur est la source de son CV ; la chargée tient le dossier de preuves pour l'audit et doit pouvoir le compléter.
- **Alternatives écartées** : formateur seul (la chargée ne pourrait pas compléter) ; chargée seule (le formateur passerait par la messagerie pour chaque mise à jour).

## V4 — Visibles du formateur concerné et de la chargée de formation seulement
- Date : 2026-11-30
- **Décision** : seuls le formateur concerné et la chargée de formation voient et téléchargent ces fichiers. Ni les autres formateurs ni les stagiaires.
- **Pourquoi** : un CV est une donnée personnelle (RGPD, D31) ; l'auditeur Qualiopi consulte le dossier avec la chargée, ce qui suffit pour l'indicateur 21.
- **Alternatives écartées** : ouvrir aux stagiaires de ses formations (exposition sans besoin, accord de l'ADAC nécessaire) ; ouvrir aux autres formateurs.

## V5 — Back : un troisième rattachement sur `Document` (un compte)
- Date : 2026-11-30
- **Décision** : la table `documents` gagne une colonne `owner_user_id` (nullable) ; un document a **exactement un** rattachement parmi formation, inscription et compte (contrainte `CHECK`). Contrat : `POST /api/documents` accepte `userId` (à la place de `formationId` / `inscriptionId`), `GET /api/documents?userId=` liste les fichiers d'un compte ; téléchargement et suppression restent `GET /documents/{id}/download` et `DELETE /documents/{id}`, avec les droits de V3 et V4. `DocumentResponse` gagne `userId` (nullable). Migration Flyway `V9`.
- **Pourquoi** : réutilise le dépôt, le stockage Supabase, le téléchargement, la suppression et, côté front, `DocumentList` / la zone de dépôt ; changement additif, aucun endpoint existant cassé.
- **Alternatives écartées** : une table et des endpoints dédiés (`/users/{id}/qualifications`), plus propres mais qui dupliquent tout le code de fichiers.
- **Changement de schéma** (D66, cas 3) : décidé par Manon, fait par elle sur une branche (V12), relu par Charlotte (Q25 de `points-pour-charlotte.md`).

## V6 — Comptes formateurs (`ADMIN`) seulement
- Date : 2026-11-30
- **Décision** : seuls les comptes `ADMIN` ont la section « Parcours et qualifications ». La chargée de formation n'en a pas : d'après Manon, elle n'est jamais formatrice. Le back refuse `userId` d'un compte qui n'est pas `ADMIN` (`400`).
- **Pourquoi** : l'indicateur 21 vise les intervenants ; la chargée n'intervient pas comme formatrice.
- **Remarque** : `tech.md` admet qu'une formation ait la chargée pour formateur (`FormationResponse.formateur` « peut être le Super Admin ») ; ce cas technique n'ouvre pas de section « Parcours et qualifications ».
- **Alternatives écartées** : une section aussi sur le profil de la chargée.

## V7 — Compte suspendu : fichiers conservés, plus de dépôt
- Date : 2026-11-30
- **Décision** : à la suspension d'un formateur, ses fichiers restent. Sur sa fiche, la chargée de formation peut encore les télécharger et les supprimer, mais plus en déposer (zone de dépôt masquée ; le back répond `409` à un dépôt). Le formateur suspendu ne se connecte plus, donc n'y a plus accès.
- **Pourquoi** : un audit peut porter sur des formations passées et sur qui les a animées ; la suppression reste possible pour la minimisation des données.
- **Ouvert** : la durée de conservation relève des procédures RGPD de l'ADAC (G10, G11, G12, `questions-pour-adac.md`) — [NEEDS CLARIFICATION: durée de conservation des CV d'un formateur parti].
- **Alternatives écartées** : rien ne change à la suspension ; suppression automatique (perte de la preuve d'audit).

## V8 — Mêmes formats et même taille que les autres documents
- Date : 2026-11-30
- **Décision** : pdf, jpg, jpeg, png, docx, xlsx, 10 Mo au plus, comme `POST /api/documents` (`tech.md` §6). Aucune règle propre à la section.
- **Pourquoi** : une seule règle dans le back et dans le front ; les diplômes scannés arrivent en image, les CV en pdf ou docx.
- **Alternatives écartées** : retirer xlsx pour cette section (deuxième règle à maintenir).

## V9 — Dépôt du formateur : notification dans la cloche de la chargée, sans e-mail
- Date : 2026-11-30
- **Décision** : quand un formateur ajoute un fichier à ses qualifications, la chargée de formation reçoit une notification dans la cloche (nouveau type de notification, lien vers la fiche du formateur). **Pas d'e-mail** : exception ponctuelle à M2, limitée à ce type (note ajoutée sous M2 dans `decisions-emails.md`). Un dépôt de la chargée elle-même ne notifie personne.
- **Pourquoi** : la chargée voit que le dossier de preuves a changé sans recevoir un courriel pour une mise à jour rare et non urgente.
- **Alternatives écartées** : aucune notification ; cloche et e-mail (règle M2 appliquée sans exception).
- **Conséquences back** : nouveau `NotificationType` et un moyen pour le service d'e-mail de l'exclure ; texte fixé par V11. Cas D66 n° 2 (contenu d'une notification) : validé ici par Manon.

## V10 — Libellé « Parcours et qualifications », sur le profil et sur la fiche
- Date : 2026-11-30
- **Décision** : la section s'appelle « Parcours et qualifications ». Elle apparaît (1) sur `/profile` du formateur, avec dépôt, téléchargement et suppression ; (2) sur la fiche `/admin/formateurs/:id`, pour la chargée de formation seulement (V4 : un formateur qui ouvre la fiche d'un autre formateur ne voit pas la section).
- **Pourquoi** : reprend les mots de l'indicateur 21 (« parcours, qualifications »), ce que l'auditeur cherchera.
- **Alternatives écartées** : « CV et diplômes » ; « Qualifications ».

## V11 — Texte de la notification
- Date : 2026-11-30
- **Décision** : « <Prénom> <Nom> a ajouté un fichier à son parcours et ses qualifications », lien vers `/admin/formateurs/:id`. Le texte suit le libellé de V10 ; pas de nom de fichier dans la notification.
- **Pourquoi** : la chargée sait qui et où regarder ; le nom du fichier se lit sur la fiche.
- **Alternatives écartées** : « Nouveau document de <Prénom Nom> : <fichier> ».

## V12 — Manon fait le changement du back sur une branche ; Charlotte relit
- Date : 2026-11-30
- **Décision** : comme pour Q22 à Q24, Manon fait le changement elle-même (D66) : branche `feature/formateur-qualifications` depuis `origin/dev`, TDD selon les règles du back, `tech.md` mis à jour dans la même branche, journal dans `docs/charlotte/changements-back.md`, demande de relecture Q25 dans `docs/charlotte/points-pour-charlotte.md`. Aucun `git push` sans demande de Manon.
- **Pourquoi** : même circuit que les trois changements précédents ; le front n'attend personne.
- **Alternatives écartées** : confier le back à Charlotte et construire le front sur des mocks MSW en attendant.

## V13 — Le formateur supprime tout fichier de son dossier (précision de conception)
- Date : 2026-11-30
- **Décision** : sur son propre compte, le formateur supprime aussi un fichier qu'y a déposé la chargée de formation (design D-2 du change). Ailleurs (formations, inscriptions), la règle « seulement ses propres envois » ne change pas.
- **Pourquoi** : V3 fait du formateur le gestionnaire de son dossier ; un CV périmé déposé par la chargée doit pouvoir être retiré par lui.
- **Alternatives écartées** : la règle « ses propres envois » (le formateur dépendrait de la chargée pour retirer un ancien CV).
- **À confirmer par Manon** : précision prise pendant la conception, pas dans le grill.
