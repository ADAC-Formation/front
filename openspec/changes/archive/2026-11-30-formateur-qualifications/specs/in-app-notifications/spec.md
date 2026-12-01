# Spec Delta

## MODIFIED Requirements

### Requirement: Ouvrir une notification
Activer une notification SHALL la marquer comme lue (`PATCH /notifications/{id}/read`) puis naviguer vers l'élément concerné : `/messages/:entityId` pour `entityType = MESSAGE` (`entityId` est l'id de l'autre participant), `/formations/:entityId` pour `FORMATION` et `/admin/formateurs/:entityId` pour `USER` (fichiers « Parcours et qualifications » d'un formateur). Un `entityType` inconnu SHALL marquer comme lue sans naviguer.

#### Scenario: Notification de message
- **WHEN** l'utilisateur active une notification `MESSAGE` d'`entityId` 7 dans la cloche
- **THEN** `PATCH /notifications/{id}/read` est envoyé et l'application navigue vers `/messages/7`

#### Scenario: Notification de formation
- **WHEN** l'utilisateur active une notification `FORMATION` d'`entityId` 12
- **THEN** l'application navigue vers `/formations/12`

#### Scenario: Notification d'un formateur
- **WHEN** la chargée de formation active une notification `USER` d'`entityId` 4
- **THEN** l'application navigue vers `/admin/formateurs/4`

#### Scenario: Type inconnu
- **WHEN** l'utilisateur active une notification d'un `entityType` non géré
- **THEN** elle est marquée comme lue et aucune navigation n'a lieu
