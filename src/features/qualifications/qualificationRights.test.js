import { describe, expect, it } from 'vitest'
import { USERS } from '../../test/session'
import { canManageQualifications, canUploadQualification } from './qualificationRights'

// Droits sur « Parcours et qualifications » (V4, V6, V7 ; design D-2, D-3) : affichés comme le back les applique.
const formateur = { ...USERS.ADMIN, activated: true }
const autreFormateur = { ...formateur, id: 22 }
const suspendu = { ...formateur, isActive: false, activated: true }
const jamaisActive = { ...formateur, isActive: false, activated: false }

describe('canManageQualifications', () => {
  it('la chargée de formation, sur tout compte formateur', () => {
    expect(canManageQualifications(USERS.SUPER_ADMIN, formateur)).toBe(true)
    expect(canManageQualifications(USERS.SUPER_ADMIN, suspendu)).toBe(true)
  })

  it('le formateur, sur son propre compte seulement', () => {
    expect(canManageQualifications(USERS.ADMIN, formateur)).toBe(true)
    expect(canManageQualifications(USERS.ADMIN, autreFormateur)).toBe(false)
  })

  it('jamais pour un stagiaire, ni sans session, ni sur un compte qui n’est pas formateur', () => {
    expect(canManageQualifications(USERS.STAGIAIRE, formateur)).toBe(false)
    expect(canManageQualifications(undefined, formateur)).toBe(false)
    expect(canManageQualifications(USERS.SUPER_ADMIN, USERS.STAGIAIRE)).toBe(false)
    expect(canManageQualifications(USERS.SUPER_ADMIN, USERS.SUPER_ADMIN)).toBe(false)
  })
})

describe('canUploadQualification', () => {
  it('pas de dépôt sur un compte suspendu (V7)', () => {
    expect(canUploadQualification(USERS.SUPER_ADMIN, suspendu)).toBe(false)
  })

  it('dépôt sur un compte actif ou jamais activé', () => {
    expect(canUploadQualification(USERS.SUPER_ADMIN, formateur)).toBe(true)
    expect(canUploadQualification(USERS.SUPER_ADMIN, jamaisActive)).toBe(true)
    expect(canUploadQualification(USERS.ADMIN, USERS.ADMIN)).toBe(true)
  })

  it('suit les droits de lecture', () => {
    expect(canUploadQualification(USERS.ADMIN, autreFormateur)).toBe(false)
  })
})
