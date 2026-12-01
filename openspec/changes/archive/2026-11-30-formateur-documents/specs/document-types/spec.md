# Spec Delta

## MODIFIED Requirements

### Requirement: Accès réservé à la chargée de formation
Le système SHALL réserver `/admin/documents`, `/admin/documents/nouveau` et `/admin/documents/:id/modifier` à la chargée de formation. Un formateur et un stagiaire SHALL être renvoyés comme sur les autres pages réservées. La tuile « Documents » du catalogue dans la page Gestion et le lien « Documents » du plan du site SHALL être visibles pour la chargée seulement. Le formateur SHALL avoir à la place sa propre tuile « Documents », qui mène à « Mes documents » (`/mes-documents`, voir `formateur-documents-page`) et jamais au catalogue.

#### Scenario: Formateur
- **WHEN** un formateur ouvre la page Gestion puis tente d'ouvrir `/admin/documents`
- **THEN** sa tuile « Documents » ne mène qu'à `/mes-documents`, et l'adresse `/admin/documents` est refusée comme les autres pages réservées
