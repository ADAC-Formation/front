# Décisions — Export Excel des listes (NOTES-24, NOTES-27)

Préfixe **E**. Front seul : aucun changement du back. Cartes du board : #95 (formations), #98 (stagiaires). Change OpenSpec : `openspec/changes/2026-11-28-excel-exports/`.

## E1 — Fichier généré dans le navigateur
- Date : 2026-11-28
- **Décision** : le `.xlsx` est construit par le front avec `write-excel-file`, déjà utilisé pour les modèles d'import (F18) et importé à la demande pour rester hors du bundle d'entrée (D59). Les données viennent des endpoints de liste existants.
- **Pourquoi** : aucun endpoint d'export dans le back (`tech.md`) ; les listes renvoient déjà tout ce qu'il faut ; pas de travail pour Charlotte.
- **Alternative écartée** : un endpoint d'export dans le back (nouveau contrat, et une décision de plus à prendre avec Charlotte).

## E2 — Toutes les lignes, quels que soient les filtres
- Date : 2026-11-28 · choix de Manon.
- **Décision** : le fichier contient **toutes** les formations (actives et archivées) ou **tous** les comptes du type (actifs, suspendus, jamais activés), sans tenir compte de la recherche, des filtres ni du tri affichés. Les données sont relues au clic (`GET /formations` sans `status`, `GET /users/{type}` sans `active`), pas prises dans le cache de la page.
- **Ordre** : formations par date de début, comme le tri par défaut de la liste ; comptes par nom puis prénom.
- **Alternative écartée** : exporter ce que la liste affiche (filtres appliqués).

## E3 — Colonnes
- Date : 2026-11-28 · choix de Manon.
- **Formations** : Intitulé, Catégorie, Début, Fin, Modalité (« Distanciel », « Présentiel », « Mixte »), Statut (« Active », « Archivée »), Formateur (prénom nom), Inscrits. Début et Fin sont de vraies dates Excel (`jj/mm/aaaa`), Inscrits un nombre.
- **Stagiaires et formateurs** : Nom, Prénom, E-mail, Statut du compte (« Actif », « Suspendu », « Jamais activé », comme la liste), Créé le (date Excel), Formations.
- **Formations d'un compte** : intitulés séparés par « ; », par ordre alphabétique, « (archivée) » après une formation archivée ; cellule vide sans formation. Stagiaire : ses inscriptions (`GET /users/{id}/inscriptions`). Formateur : les formations qu'il anime (`formateur.id` dans `GET /formations`).
- En-têtes en gras, première ligne figée.
- **Alternative écartée** : reprendre les colonnes du modèle d'import (fichier réimportable, mais sans statut ni inscrits).

## E4 — Une requête par stagiaire, quatre à la fois, tout ou rien
- Date : 2026-11-28
- **Décision** : le back n'a pas d'endpoint groupé pour les inscriptions de tous les stagiaires : l'export appelle `GET /users/{id}/inscriptions` pour chaque stagiaire, **quatre requêtes à la fois au plus**. Si une seule échoue, aucun fichier n'est produit et un message d'erreur s'affiche (pas de fichier partiel présenté comme complet). Le bouton reste désactivé pendant la préparation (« Préparation du fichier… »).
- **Pourquoi** : choix de Manon d'avoir les formations dans le fichier ; quatre à la fois évite d'envoyer des centaines de requêtes d'un coup.
- **À proposer à Charlotte si la liste grossit** : un endpoint groupé (une requête au lieu de N).

## E5 — Chargée de formation seulement, sur les trois listes
- Date : 2026-11-28 · choix de Manon.
- **Décision** : le bouton « Télécharger » (sans « (Excel) », choix de Manon) est dans l'en-tête de la liste des formations, des stagiaires et des formateurs (même page, D54), pour la chargée de formation seulement. Le formateur n'a pas le bouton (`GET /users/{id}/inscriptions` lui répond `403`, H19).
- **Nom du fichier** : `formations-AAAA-MM-JJ.xlsx`, `stagiaires-AAAA-MM-JJ.xlsx`, `formateurs-AAAA-MM-JJ.xlsx` (date du jour, heure locale).
