import { ROLES } from '../../utils/roles'
import { ACCOUNT_STATUS, accountStatus } from '../accounts/accountKinds'

// Droits sur « Parcours et qualifications » d'un formateur (NOTES-07, V4, V6, V7 ; design D-2, D-3), sans rendu :
// affichés exactement comme le back les applique (G2). `owner` : le compte formateur dont on regarde les fichiers.

// Voir, télécharger et supprimer : la chargée de formation sur tout compte formateur, le formateur sur le sien.
export function canManageQualifications(user, owner) {
  if (!user || owner?.role !== ROLES.ADMIN) return false
  if (user.role === ROLES.SUPER_ADMIN) return true
  return user.role === ROLES.ADMIN && user.id === owner.id
}

// Déposer : mêmes droits, sauf sur un compte suspendu (un compte jamais activé accepte les dépôts).
export const canUploadQualification = (user, owner) =>
  canManageQualifications(user, owner) && accountStatus(owner) !== ACCOUNT_STATUS.SUSPENDED
