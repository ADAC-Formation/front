# Spec Delta

## ADDED Requirements

### Requirement: Pagination de la liste des formations
La liste des formations SHALL afficher au plus 10 formations à la fois, prises dans la liste filtrée et triée (F26). Quand il y a plus de 10 formations, une navigation « Pagination » SHALL suivre la liste avec « Précédent », « Page X sur Y » et « Suivant » ; « Précédent » SHALL être désactivé à la première page, « Suivant » à la dernière. Avec 10 formations ou moins, aucune navigation NE SHALL être affichée. Le compteur de la carte SHALL garder le nombre total de formations. Le front NE SHALL faire aucun appel au back pour changer de page.

#### Scenario: Plus de 10 formations
- **WHEN** 23 formations correspondent aux filtres
- **THEN** les 10 premières sont affichées, avec « Page 1 sur 3 » et « 23 formations »

#### Scenario: Page suivante
- **WHEN** l'utilisateur clique sur « Suivant »
- **THEN** les formations 11 à 20 sont affichées, « Page 2 sur 3 », et le focus est sur le titre de la carte

#### Scenario: Une seule page
- **WHEN** 10 formations ou moins correspondent aux filtres
- **THEN** aucune navigation « Pagination » n'est affichée

### Requirement: Retour à la page 1
Un changement de recherche, de catégorie, de tri, de statut ou de périmètre SHALL ramener la liste à la page 1. La page NE SHALL PAS être enregistrée dans l'URL : en revenant sur la liste, l'utilisateur la retrouve à la page 1 (F26). Si la liste rétrécit sous la page affichée, la dernière page SHALL s'afficher.

#### Scenario: Recherche depuis la page 2
- **WHEN** l'utilisateur est à la page 2 et tape une recherche
- **THEN** la liste revient à la page 1 des résultats
