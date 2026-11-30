import { describe, expect, it } from 'vitest'
import { USERS } from '../../test/session'
import { canManageSupports, canSendSupport, canUploadSupport } from './supportRights'

// Droits sur les « Supports à envoyer » d'un formateur (NOTES-08, K3, K7) : mêmes règles que « Parcours et
// qualifications », et l'envoi pour qui gère les supports.
const formateur = { ...USERS.ADMIN, activated: true }
const autreFormateur = { ...formateur, id: 22 }
const suspendu = { ...formateur, isActive: false }

describe('supportRights', () => {
  it.each([
    ['la chargée de formation', USERS.SUPER_ADMIN, formateur, true],
    ['le formateur sur son compte', formateur, formateur, true],
    ['un formateur sur le compte d’un autre', formateur, autreFormateur, false],
    ['un stagiaire', USERS.STAGIAIRE, formateur, false],
    ['sans session', null, formateur, false],
  ])('gérer et envoyer : %s', (_label, user, owner, expected) => {
    expect(canManageSupports(user, owner)).toBe(expected)
    expect(canSendSupport(user, owner)).toBe(expected)
  })

  it('aucun support sur un compte qui n’est pas formateur', () => {
    expect(canManageSupports(USERS.SUPER_ADMIN, USERS.STAGIAIRE)).toBe(false)
  })

  it('pas de dépôt sur un compte suspendu, mais la gestion reste possible', () => {
    expect(canUploadSupport(USERS.SUPER_ADMIN, suspendu)).toBe(false)
    expect(canManageSupports(USERS.SUPER_ADMIN, suspendu)).toBe(true)
    expect(canUploadSupport(USERS.SUPER_ADMIN, formateur)).toBe(true)
  })
})
