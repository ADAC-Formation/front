# Ce que disent les procédures internes de l'ADAC

> **Source.** Documents transmis par l'ADAC à Manon le 2026-11-29 (`resources/Documents ADAC/`, hors git) : **A00** (référencement des fiches procédures), **A10** (cadre général de l'activité formation, mise à jour 03/03/2026), **A40** (suivi administratif d'une action de formation, mise à jour 23/06/2026), **D11** (mémo formateur, mise à jour 24/06/2026) et la **charte graphique** (mai 2023).
> **Statut.** Lecture faite par l'équipe de développement : ce sont des faits tirés des documents, pas des décisions du portail. Les points encore flous sont reportés dans `questions-pour-adac.md`. Les décisions qui s'en servent les citent.

## 1. Qui fait quoi

Les procédures désignent les personnes par leurs initiales ; A10 donne les fonctions.

| Fonction (A10) | Initiales dans A40 / D11 | Rôle dans la formation |
|---|---|---|
| Responsable administrative | **FA** | Suivi et coordination : demandes d'inscription, accusés de réception, conventions, base de données, convocations, mise à jour après la formation, archivage informatique, prospection |
| Chargée de relation et communication | **CC** (A40), sans doute **DS** (D11) | Organisation pédagogique et logistique (salle, matériel), formulaires d'évaluation, suivi des auto-évaluations, attestations, évaluations à froid, site internet |
| Comptable | **ED** (probable) | Convention, réservation, engagement financier, facturation (E20), archivage papier |
| Direction | **ARF** (probable) | Validation ; signe les devis, oriente les demandes sur mesure, tient les outils pédagogiques à jour |
| Formatrices / formateurs | — | Programme, déroulé, auto-évaluations, émargement, attestation, bilan |
| Bureau | — | Politique de l'offre ; décide du maintien d'une formation sous le seuil |

👉 La « chargée de formation » du portail (`SUPER_ADMIN`) recouvre au moins FA et CC/DS. La correspondance des initiales est à confirmer (`questions-pour-adac.md` F2).

## 2. Types d'actions

- **Catalogue** : offre identifiée, élaborée, diffusée (B10, B30).
- **Sur mesure / intra** : recueil d'informations ou appel d'offres → validation par la direction → diagnostic avec le formateur référent (fiche **F11**) → devis. Les fiches de suivi distinguent **inter** et **intra** (D35a / D35b).
- **PCB (Point Conseil Budget)** : public cible (animateurs de PCB : travailleurs sociaux, banquiers, bénévoles), avec **deux formations dédiées** (A10) montées avec la Banque de France, Finances & Pédagogie et France ESF ; recueil d'informations préalable pour adapter la formation ; PCB1 suivie à part (partenariat France ESF, conditions financières propres, A40) ; auto-évaluation spécifique (E11b).
- **CACEPISA** : 7 formations intègrent des enregistrements d'entretiens réels ; elles portent un logo propre.

Trois tiers distincts autour du stagiaire : le **commanditaire** (en général l'employeur, signe la convention et répond à l'évaluation à froid), le **financeur** (en général un OPCO, évaluation à froid E14c) et, pour un organisme public, un **bon de commande** (facturation Chorus).

## 3. Déroulé d'une formation (A40, D11)

### Avant

1. Réception de la **pré-inscription** (mail ou Framaforms) → accusé de réception au demandeur, stagiaire en copie.
2. Vérification de l'adéquation avec l'offre → **acceptée** (confirmer, envoyer la fiche d'inscription si besoin) ou **refusée** (informer, proposer une autre formation).
3. Réception de la fiche complétée → **confirmation de l'inscription**.
4. Devis (sur demande) + CGV, puis **convention** envoyée au commanditaire.
5. Saisie dans la **base de données formation** (C21 d'après A00, « C22 onglet inscriptions » d'après A40), qui sert au publipostage des conventions, convocations et attestations.
6. Formulaires Framaforms : **auto-évaluation de début et de fin** (QR code), **évaluation à chaud**, **évaluations à froid**.
7. **Convocation à J-21** : logistique, liens et QR codes des évaluations, règlement intérieur (D42), programme, notice visio (D33).
8. **Maintien décidé à J-30** : une formation est maintenue à partir de **4 apprenants** (présentiel comme distanciel) ; en dessous, le Bureau décide. Annulation : matrice A43.
9. **J-7** : vérifier les auto-évaluations de début, relancer, transmettre les résultats au formateur.

### Pendant

- **Émargement par demi-journée** (D51) ; capture d'écran en visio ; absences et retards de plus d'une heure notés.
- Toute absence est signalée à FA ou DS, qui **préviennent l'employeur**.
- Rappels du formateur : règlement intérieur ; **les supports restent la propriété de l'ADAC**, pour un usage strictement personnel, sans diffusion ; l'évaluation à chaud conditionne l'attestation ; évaluation à froid dans 6 mois ; suivi possible pendant 6 mois.
- Dysfonctionnement majeur tracé (D71) et signalé à FA.

### Après

- Le formateur dépose l'émargement, coche les **objectifs atteints** sur l'attestation (E21), la **signe seul** (le stagiaire ne signe plus) et l'enregistre en PDF ; il remplit son **bilan** (E13).
- Le formateur **envoie aux stagiaires les documents complémentaires** ou produits pendant la formation, et garde une trace des productions des stagiaires.
- Relance groupée des stagiaires qui n'ont pas rempli l'évaluation à chaud : **8 jours** pour le faire ; ensuite, l'attestation est envoyée **seulement à ceux qui l'ont remplie**.
- Mise à jour de la base : réalisation, heures d'absence, **accord ou non du stagiaire pour être recontacté**.
- Facturation (E20), synthèse annuelle des évaluations à chaud (formations catalogue seulement).
- **Suivi de 6 mois** : le stagiaire peut solliciter le formateur.
- **À 6 mois** : évaluations à froid du stagiaire (E14), du commanditaire (E14a ; E14b si le commanditaire est l'ADAC) et du financeur (E14c), une relance à 8 jours.
- Archivage : papier (convention, programme, devis, factures, émargement, marché public) ; informatique **3 ans après la réalisation** (RGPD), selon les procédures G10 à G12.

## 4. Conséquences pour le portail

| Constat | Conséquence |
|---|---|
| Beaucoup se passe **après** la date de fin (dépôts, attestations, documents envoyés, 6 mois de suivi, évaluations à froid) | Une formation ne peut pas être archivée (lecture seule) à sa date de fin : phases de formation, NOTES-22 (#93) |
| Le stagiaire ne fournit, d'après A40, que la **fiche d'inscription** ; tout le reste vient de l'ADAC | La liste fictive (`documents-obligatoires-factices.md`) surestime les pièces du stagiaire : à confirmer (A1) avant de la remplacer |
| Les relances portent sur les **évaluations**, pas sur des fichiers | NOTES-23 (#94) : relance des pièces manquantes faite (G37) ; relance des évaluations à revoir avec l'ADAC (I2, I3) : NOTES-41 (#113) |
| Seuil de **4 inscrits**, décision à J-30 | Alerte « effectif insuffisant » sur les formations planifiées (NOTES-39) |
| Supports = propriété de l'ADAC | Mention sur l'onglet documents du stagiaire (NOTES-36) |
| Accord pour être recontacté, e-mails déjà envoyés à la main | NOTES-28 à 30 (#99 à #101) |

## 5. Charte graphique (mai 2023)

- **Couleurs du logo** : rouge `#cc3d34`, rose `#F35E6C`, orange `#d9812c`, jaune `#f6d628`, gris foncé `#1f2629`, gris `#949598`. Le gris `#949598` n'a que **2,9:1** de contraste sur blanc : jamais pour du texte (WCAG AA).
- **Titres** : Lato gras, rouge `#CC3D34` (niveaux 1 et 2), puis orange `#d9812c` (niveau 3). **Texte** : Avenir Next LT Pro Light, 11 pt, noir. **Pied de page** : Abadi 8 pt. Avenir Next et Abadi sont des polices payantes, non auto-hébergeables sans licence web (D31).
- **Écrits** : texte aligné à gauche (règles FALC), « ADAC » en majuscules, « C.ESF » pour Conseiller(ère) en Économie Sociale Familiale.
- **Signature des e-mails** : bloc rouge avec la devise « Accompagner, Dynamiser, Agir, Créer, le social autrement », adresse du siège, téléphone, adac@adac.asso.fr, nom et fonction en rouge, mention de confidentialité.
- Pas de règle d'usage du logo (taille minimale, marges).

## 6. Index des procédures (A00)

Documents cités par le portail ou utiles à demander (`questions-pour-adac.md`, section J) :

| Réf. | Intitulé | Intérêt pour le portail |
|---|---|---|
| A41 | Matrice référencement des formations | Codes des formations (section D) |
| A42 / A43 | Validation / annulation d'une formation | Maintien à J-30, état « annulée » |
| B11 | Matrice graphique fiche formation | Champs d'une formation (section B) |
| B13 / B20 | Équipe de formatrices / mise à jour des compétences | CV des formateurs, ind. 21 (NOTES-07) |
| C13 | Matrice programme de formation | Champs d'une formation |
| C20 / C21 | Fiche d'inscription / base de données | Pièces du stagiaire, colonnes de l'import (sections A et E) |
| D12 / D13 | Formateur occasionnel / nouveau formateur | Comptes formateurs |
| D33 / D42 | Notice visio stagiaire / règlement intérieur | Documents de la formation |
| D35a / D35b | Fiche suivi inter / intra | Types d'actions |
| D60 | Gestion des absences | Émargement, ind. 12 |
| E15 | Fichier des améliorations | Amélioration continue, ind. 32 |
| E21 | Attestation de formation | Ind. 11 |
| G10 à G12 | RGPD formateur, formateur occasionnel, Uniformation | Durées de conservation, données sensibles (sections A et G) |

Les numéros ne concordent pas tout à fait entre A00 et A40 (fiche d'inscription C20 ou C21 ; base de données C21 ou C22 ; feuille d'émargement D50 ou D51) : A00 est retenu ici, A40 cité entre parenthèses quand il diffère.
