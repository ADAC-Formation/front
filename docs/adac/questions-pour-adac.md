# Questions pour l'ADAC

Document à remettre à l'ADAC (la chargée de formation) pour cadrer ce que le portail doit gérer. Les réponses décident des changements à demander ensuite à Charlotte (back) et de ce que le front affiche. Aucune question ici n'est adressée à Charlotte.

Créé le 2026-11-09. **Revu le 2026-11-29** après lecture de vos procédures A00, A10, A40, D11 et de la charte graphique : les questions auxquelles elles répondent ont été retirées (ce que nous en avons compris est dans `procedures-adac.md`) et les questions qu'elles soulèvent ont été ajoutées. Chaque réponse est à noter dans la colonne ou sous la question, puis reportée dans `docs/decisions/decisions-*.md` par Manon.

Autres questions déjà prêtes pour l'ADAC, ailleurs : `qualiopi-criteres.md` §6 (preuves demandées à l'audit, certification, sous-traitance, registre officiel, référents) et `adac-site-reference.md` §9 (équivalences de rôles, libellés).

> **Ce que nous avons compris de vos procédures, à corriger si besoin.** Le stagiaire envoie sa fiche d'inscription ; l'ADAC produit tout le reste (programme, devis, convention, convocation à J-21, émargement, attestation). Une formation est maintenue à partir de 4 inscrits, décision à J-30. Les relances portent sur les évaluations (Framaforms) : l'attestation n'est envoyée qu'après l'évaluation à chaud. Le suivi dure 6 mois après la formation, jusqu'aux évaluations à froid. Les dossiers informatiques sont conservés 3 ans après la réalisation. Détail : `procedures-adac.md`.

---

## A. Documents d'un stagiaire

Contexte : le portail affiche une liste de contrôle des pièces de chaque stagiaire (une coche verte par pièce reçue). D'après votre procédure A40, le stagiaire ne fournit que sa **fiche d'inscription** ; tout le reste vient de l'ADAC.

| # | Question | Réponse de l'ADAC |
|---|---|---|
| A1 | En dehors de la **fiche d'inscription**, le stagiaire doit-il fournir d'autres pièces (justificatif de prise en charge, pièce d'identité, attestation liée au handicap…) ? Si oui, merci de les lister avec le modèle de tableau ci-dessous, en précisant si la liste change selon la formation, la catégorie ou le financeur. | |
| A2 | Un document reçu doit-il être **validé** par la chargée de formation (états « reçu », « validé », « à refaire ») ou suffit-il qu'il soit déposé ? | |
| A3 | Y a-t-il des documents **sensibles** (situation de handicap, financement, état civil) qui ne doivent être vus que par la chargée de formation, et pas par le formateur ? Votre procédure G10 (RGPD) répond-elle à cette question ? | |
| A4 | Formats et taille : PDF, JPG, PNG, DOCX, XLSX et 10 Mo par fichier conviennent-ils ? | |
| A5 | Le portail doit-il servir à **remettre** au stagiaire la convocation, le programme, le règlement intérieur, la notice visio et l'**attestation**, ou ces documents restent-ils envoyés par e-mail (publipostage depuis votre base de données) ? Les deux ? | |
| A6 | Le formateur peut-il déposer dans le portail l'**émargement** (ou les captures d'écran en visio), les **attestations** signées et les **documents complémentaires** envoyés après la formation, à la place du dossier informatique ? | |
| A7 | D11 demande au formateur de rappeler que **les supports restent la propriété de l'ADAC**, pour un usage strictement personnel. Pouvons-nous afficher cette mention sous les documents de la formation, côté stagiaire ? Avez-vous un texte exact à reprendre ? | |

Modèle de tableau pour répondre à A1 (une ligne par document ; copier-coller dans un tableur ou un courriel est possible) :

| Formation, catégorie ou « toutes » | Nom du document | Obligatoire ? (oui / non / selon la situation) | À fournir quand ? | Date limite | Remarque |
|---|---|---|---|---|---|
| | | | | | |

---

## B. Informations d'une formation

Champs déjà présents dans le portail : **intitulé**, **description** (texte libre), **date de début**, **date de fin**, **modalité** (présentiel, distanciel, mixte), **catégorie**, **formateur** (un seul), **statut** (active ou archivée).

Plutôt que de remplir un long tableau, **le plus simple est de nous envoyer votre matrice de fiche formation (B11) et votre matrice de programme (C13)** : leurs rubriques nous donnent les champs. Ensuite, merci d'indiquer pour chaque information ci-dessous : **indispensable**, **souhaitable** ou **inutile**.

### B1. Informations de la fiche formation

Les méthodes pédagogiques et les modalités d'évaluation sont communes à vos formations (A10) : le portail peut les afficher comme un texte général, sans champ par formation. L'effectif minimum est connu (4 apprenants).

| Information | Pourquoi | Indispensable / souhaitable / inutile | Exemple ou remarque |
|---|---|---|---|
| Code de référence (ES01, MI02…) | Retrouver la formation du catalogue (section D) | | |
| Durée totale en heures | Information du public (ind. 1) | | |
| Horaires et nombre de jours (dates non consécutives ?) | Planning réel du stagiaire | | |
| Lieu : adresse et salle, ou lien de la visio | Convocation, accès | | |
| **Effectif maximum** (places) | Liste d'attente | | |
| Public visé | Information du public (ind. 1) | | |
| Prérequis | Information du public (ind. 1, 8) | | |
| Objectifs, formulés en compétences visées | Ind. 5 ; ce sont aussi les cases cochées sur l'attestation (E21) | | |
| Programme ou déroulé détaillé | Ind. 6 (aujourd'hui : texte libre dans « description ») | | |
| Tarif (par personne, groupe ou intra) et financement | Ind. 1 | | |
| Délai d'accès et date limite d'inscription | Ind. 1 | | |
| Accessibilité aux personnes en situation de handicap | Ind. 4, 9 | | |
| Mention **CACEPISA** (7 formations, logo propre) | Mettre en avant la méthode | | |

### B2. Personnes et rôles liés à la formation

| Information | Pourquoi | Indispensable / souhaitable / inutile | Exemple ou remarque |
|---|---|---|---|
| Plusieurs formateurs pour une même formation (aujourd'hui : un seul) | Intervenants multiples | | |
| Référent pédagogique, référent administratif, référent handicap | Ind. 9 | | |
| Parcours et qualifications du formateur (CV, diplômes) : votre document B13 « Équipe de formatrices » peut-il servir de base ? | Ind. 21 | | |

### B3. Organisation des formations

| # | Question | Réponse de l'ADAC |
|---|---|---|
| B4 | Une formation du catalogue est-elle **organisée plusieurs fois** dans l'année (plusieurs sessions avec leurs propres dates, lieux, stagiaires) ? Si oui, faut-il distinguer la **formation** (la fiche du catalogue) de la **session** (une date précise) ? | |
| B5 | Vos procédures distinguent **catalogue**, **sur mesure** et **inter / intra** (D35a, D35b). Le portail doit-il afficher ce type sur la formation ? | |
| B6 | Le **commanditaire** (en général l'employeur) et le **financeur** (en général un OPCO) interviennent dans la convention, les absences et les évaluations à froid. Le portail doit-il les connaître, **par stagiaire** ou **par formation** (intra) ? | |
| B7 | Quelles informations doivent être **visibles par le stagiaire**, et lesquelles seulement par la chargée de formation et le formateur ? | |
| B8 | Une formation **annulée** (procédure A43) doit-elle rester visible dans le portail avec un état « Annulée », ou être supprimée ? | |

---

## C. Ce que voit le formateur

Contexte : aujourd'hui le back limite le formateur à **ses propres formations** et à leurs stagiaires, ce que confirme votre mémo D11 (le formateur consulte les informations de ses stagiaires). Le front voudrait lui montrer **toutes les formations en lecture seule**, avec « Mes formations » par défaut. Charlotte attend votre avis avant de toucher au back.

| # | Question | Réponse de l'ADAC |
|---|---|---|
| C1 | Un formateur doit-il pouvoir **voir les formations des autres formateurs** (titre, dates, modalité) ? Pourquoi (coordination, remplacement, culture commune) ? | |
| C2 | Si oui, que doit-il voir sur une formation qui n'est **pas la sienne** : seulement la fiche, ou aussi la **liste des inscrits** et les **documents** ? | |
| C3 | Un formateur peut-il écrire à un stagiaire qui n'est pas dans l'une de ses formations ? | |
| C4 | Vos procédures prévoient des **formateurs occasionnels** (D12, G11). Ont-ils un compte dans le portail avec les mêmes droits qu'un formateur permanent ? | |

---

## D. Code de référence des formations et formations PCB

| # | Question | Réponse de l'ADAC |
|---|---|---|
| D1 | Les codes du site (**ES01, MI02, DB04, PCB1, IN03**…) sont-ils **utilisés au quotidien** (devis, conventions, planning, tableur) ? Que signifient leurs lettres et leurs chiffres ? Votre matrice A41 « Référencement des formations » les recense-t-elle ? | |
| D2 | Faut-il les **afficher et les saisir** dans le portail (champ facultatif « Référence ») ? Doivent-ils être **uniques** ? | |
| D3 | A10 parle de **deux formations dédiées aux PCB**, le site en montre trois (PCB1 à PCB3) et A40 cite PCB1 (partenariat France ESF). Lesquelles sont réservées aux PCB ? Une catégorie « PCB » suffit-elle pour les retrouver ? | |

---

## E. Fichier Excel des formations et des inscriptions

Le portail permet à la chargée de formation d'importer des formations depuis un fichier Excel. Ses colonnes sont **provisoires** tant que nous n'avons pas votre fichier réel. Vos procédures citent une **base de données formation** (C21 d'après A00, « C22, onglet inscriptions » d'après A40) qui sert au publipostage des conventions, convocations et attestations.

| # | Demande | Réponse de l'ADAC |
|---|---|---|
| E1 | **Pouvez-vous nous envoyer cette base de données**, même vidée de ses données personnelles ou remplie de données fictives ? Les en-têtes de colonnes de chaque onglet et deux ou trois lignes d'exemple suffisent. | |
| E2 | A-t-elle **une ligne par formation, par session ou par inscription** ? Quels onglets contient-elle ? | |
| E3 | Quelles colonnes sont **toujours remplies**, lesquelles sont facultatives ? Quel format pour les dates, les durées et les tarifs ? | |

---

## F. Vocabulaire et personnes du portail

| # | Question | Réponse de l'ADAC |
|---|---|---|
| F1 | Vos procédures disent tantôt « formateur », tantôt « formatrice ». Dans le portail, le rôle doit-il s'appeler **« Formateur »**, **« Formateur·rice »** ou **« Formatrice »** ? | |
| F2 | Le portail a un seul rôle de gestion, « Chargée de formation ». Vos procédures répartissent ce travail entre la **responsable administrative** (FA), la **chargée de relation et communication** (CC ou DS), la **comptable** (ED ?) et la **direction** (ARF ?). Les initiales sont-elles justes ? **Qui doit avoir un compte de gestion** dans le portail, et le même rôle convient-il à toutes ? | |
| F3 | Vos procédures disent « distanciel » (A10, A40) et « visio » (D11, convocation D41b). Le portail affiche « Présentiel / Distanciel / Mixte » : ces mots vous conviennent-ils ? | |
| F4 | « Chargée de formation » doit-il rester le libellé du rôle, ou faut-il reprendre l'intitulé réel (par exemple « Responsable administrative ») ? | |

---

## G. Mentions légales et confidentialité (HU-S02)

La page `/mentions-legales` du portail est en ligne. Ces informations n'étant pas sur votre site, elle affiche « À renseigner par l'ADAC » à leur place : nous ne pouvons pas les deviner. Adresse, e-mail et téléphone sont repris de votre site : merci de confirmer qu'ils sont aussi ceux à afficher.

| # | Demande | Réponse de l'ADAC |
|---|---|---|
| G1 | Quel est le **numéro SIRET** de l'ADAC ? | |
| G2 | Quel est le **numéro de déclaration d'activité** (organisme de formation) ? | |
| G3 | Qui est le **directeur ou la directrice de la publication** du portail (nom et fonction) ? | |
| G4 | A40 prévoit de conserver le dossier informatique **3 ans après la réalisation** de la formation. Cette durée s'applique-t-elle aussi au **compte** du stagiaire, à ses **inscriptions**, ses **documents** et ses **messages** dans le portail ? Pouvez-vous nous transmettre vos procédures **G10 à G12** (RGPD) ? | |
| G5 | Quelle adresse de contact faut-il donner pour **exercer ses droits** sur ses données (accès, rectification, effacement) : adac@adac.asso.fr ou une autre ? Y a-t-il un référent pour les données personnelles ? | |
| G6 | **Qui héberge le portail** (nom et adresse de l'hébergeur) ? Si vous ne le savez pas, Charlotte, qui gère le déploiement, pourra le dire : dites-nous seulement que c'est à elle de le fournir. | |
| G7 | Souhaitez-vous **relire ou remplacer le texte de la section « Confidentialité »** par celui de votre association (s'il existe déjà) ? | |

---

## H. Logo et charte graphique (NOTES-01, NOTES-14)

Le portail affiche aujourd'hui votre logo à partir d'une image récupérée en basse définition : le dessin n'y mesure qu'environ 700 pixels de large. Au-delà d'une certaine taille, il devient flou sur les écrans haute définition (ordinateurs récents, téléphones), ce qui nous empêche de l'agrandir sur la page de connexion et en haut des pages. Sur fond sombre, nous avons dû l'entourer d'un halo blanc pour que le mot « adac » reste lisible.

Votre charte graphique de mai 2023 nous donne les couleurs et les polices ; elle ne dit rien de l'usage du logo.

| # | Demande | Réponse de l'ADAC |
|---|---|---|
| H1 | Pouvez-vous nous transmettre le **fichier original du logo**, en format vectoriel de préférence : **SVG**, **AI** (Illustrator), **EPS** ou **PDF**, tel que fourni par la personne qui l'a créé ou votre imprimeur ? À défaut, une image **PNG de 2000 pixels de large au moins**, sur fond transparent. | |
| H2 | Existe-t-il une **version du logo pour fond sombre** (par exemple avec le mot « adac » en blanc) ? Si oui, merci de la joindre aussi. | |
| H3 | Y a-t-il des **règles d'usage du logo** (taille minimale, marges autour du logo) ? | |
| H4 | La charte prévoit la police **Avenir Next LT Pro** pour le texte. C'est une police payante : l'ADAC a-t-elle une **licence pour le web** ? Sinon, nous gardons une police libre proche. | |

---

## I. Après la formation : suivi et évaluations

Contexte : le portail ne gère pas encore la vie d'une formation après sa date de fin. Nous proposons qu'une formation passe par des **phases** : **planifiée** → **en cours** → **suivi post-formation** (dépôts, attestations, messagerie et évaluations à froid toujours possibles) → **archivée** (lecture seule). Un archivage le jour de la fin bloquerait tout ce que vos procédures prévoient ensuite.

| # | Question | Réponse de l'ADAC |
|---|---|---|
| I1 | La phase de **suivi post-formation** doit-elle durer **6 mois** (jusqu'aux évaluations à froid), puis la formation être archivée ? L'archivage doit-il être **automatique** ou **proposé** à la chargée de formation, qui confirme ? | |
| I2 | Le portail doit-il afficher, sur chaque formation, les **liens des évaluations** Framaforms (auto-évaluation de début et de fin, évaluation à chaud, évaluation à froid) pour que le stagiaire les retrouve ailleurs que dans la convocation ? | |
| I3 | Faut-il pouvoir **noter dans le portail** quels stagiaires ont rempli l'évaluation à chaud, pour savoir à qui envoyer l'attestation et qui relancer ? Ou ce suivi reste-t-il dans Framaforms et votre base de données ? | |
| I4 | La **présence** (émargement par demi-journée, heures d'absence, procédure D60) doit-elle être saisie dans le portail, ou reste-t-elle sur papier et dans votre base de données ? | |
| I5 | Vous envoyez aujourd'hui plusieurs e-mails à la main : accusé de réception de la demande, confirmation d'inscription, convocation à J-21, relance de l'évaluation à chaud, envoi de l'attestation, évaluation à froid à 6 mois. **Lesquels le portail doit-il envoyer lui-même**, et lesquels restent manuels ? Pouvez-vous nous transmettre les textes actuels ? | |
| I6 | Votre base de données note si le stagiaire **accepte d'être recontacté**. Cet accord est-il demandé sur la fiche d'inscription ? Le portail doit-il le demander lui-même, par exemple à la première connexion ? | |
| I7 | Une formation sous le seuil de **4 inscrits** à J-30 : le portail doit-il le **signaler** à la chargée de formation (par exemple un badge « Effectif insuffisant » sur la formation) ? | |

---

## J. Inscriptions

| # | Question | Réponse de l'ADAC |
|---|---|---|
| J1 | A40 décrit une **pré-inscription** (demande reçue, vérifiée, puis acceptée ou refusée) avant la **confirmation**. Aujourd'hui, le portail n'a que des inscriptions confirmées, créées par la chargée de formation. Le compte du stagiaire doit-il être créé **à la confirmation** seulement, ou dès la pré-inscription ? | |
| J2 | La pré-inscription doit-elle un jour se faire **dans le portail** (à la place du formulaire Framaforms du site), ou reste-t-elle hors du portail ? | |

---

## K. Documents que nous aimerions recevoir

Vos procédures citent ces modèles ; les avoir (vides ou avec des données fictives) nous éviterait beaucoup de questions.

| Réf. | Document | Pour |
|---|---|---|
| C21 (C22 dans A40) | Base de données formation | Import Excel, inscriptions (section E) |
| C20 (C21 dans A40) | Fiche d'inscription | Pièces du stagiaire (section A) |
| B11 et C13 | Matrice fiche formation, matrice programme | Champs d'une formation (section B) |
| A41 | Matrice référencement des formations | Codes (section D) |
| A42 et A43 | Validation et annulation d'une formation | Maintien, état « annulée » (B8, I7) |
| B13 | Équipe de formatrices | CV des formateurs (B2) |
| D41, D41b, D41c | Convocations | E-mails automatiques (I5) |
| E21 | Attestation de formation | Attestation (A5, I3) |
| G10, G11, G12 | Procédures RGPD | Conservation, données sensibles (A3, G4) |
| — | Fichier original du logo | Logo (H1, H2) |

Merci de répondre dans ce document (ou par courriel) ; nous reportons ensuite chaque réponse dans les décisions du projet.
