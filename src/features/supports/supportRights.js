import { canManageQualifications, canUploadQualification } from '../qualifications/qualificationRights'

// Droits sur les « Supports à envoyer » d'un formateur (NOTES-08), sans rendu. K3 : mêmes règles que « Parcours et
// qualifications » (la chargée de formation sur tout compte formateur, le formateur sur le sien ; pas de dépôt sur un
// compte suspendu). K7 : qui gère les supports peut aussi les envoyer dans des formations.
export const canManageSupports = canManageQualifications
export const canUploadSupport = canUploadQualification
export const canSendSupport = canManageSupports
