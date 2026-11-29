import { describe, expect, it } from 'vitest'
import { ROLES } from '../../utils/roles'
import {
  FOLLOW_UP_MONTHS,
  PHASES,
  followUpEnd,
  formationPhase,
  phaseFiltersFor,
  phaseLabel,
  toIsoDay,
} from './formationPhases'

const formation = (overrides = {}) => ({
  status: 'ACTIVE',
  dateDebut: '2026-03-10',
  dateFin: '2026-03-12',
  ...overrides,
})

describe('followUpEnd', () => {
  it('ajoute les mois de suivi à la date de fin', () => {
    expect(FOLLOW_UP_MONTHS).toBe(6)
    expect(followUpEnd('2026-03-12')).toBe('2026-09-12')
  })

  it("passe à l'année suivante", () => {
    expect(followUpEnd('2026-11-20')).toBe('2027-05-20')
  })

  it('garde le dernier jour d’un mois plus court', () => {
    expect(followUpEnd('2026-08-31')).toBe('2027-02-28')
    expect(followUpEnd('2027-08-31')).toBe('2028-02-29')
  })
})

describe('toIsoDay', () => {
  it('donne le jour local, pas le jour UTC', () => {
    expect(toIsoDay(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05')
    expect(toIsoDay(new Date(2026, 10, 29, 0, 10))).toBe('2026-11-29')
  })
})

describe('formationPhase', () => {
  it('planifiée avant le premier jour', () => {
    expect(formationPhase(formation(), '2026-03-09')).toBe(PHASES.PLANNED)
  })

  it('en cours du premier au dernier jour, inclus', () => {
    expect(formationPhase(formation(), '2026-03-10')).toBe(PHASES.IN_PROGRESS)
    expect(formationPhase(formation(), '2026-03-12')).toBe(PHASES.IN_PROGRESS)
  })

  it('en suivi du lendemain de la fin à la fin du suivi, incluse', () => {
    expect(formationPhase(formation(), '2026-03-13')).toBe(PHASES.FOLLOW_UP)
    expect(formationPhase(formation(), '2026-09-12')).toBe(PHASES.FOLLOW_UP)
  })

  it('à archiver une fois le suivi terminé', () => {
    expect(formationPhase(formation(), '2026-09-13')).toBe(PHASES.TO_ARCHIVE)
  })

  it('archivée quelles que soient les dates quand le statut est ARCHIVED', () => {
    expect(formationPhase(formation({ status: 'ARCHIVED' }), '2026-03-09')).toBe(PHASES.ARCHIVED)
    expect(formationPhase(formation({ status: 'ARCHIVED' }), '2026-03-11')).toBe(PHASES.ARCHIVED)
  })

  it("gère une formation d'un jour", () => {
    const oneDay = formation({ dateDebut: '2026-03-10', dateFin: '2026-03-10' })
    expect(formationPhase(oneDay, '2026-03-10')).toBe(PHASES.IN_PROGRESS)
    expect(formationPhase(oneDay, '2026-03-11')).toBe(PHASES.FOLLOW_UP)
  })
})

describe('phaseLabel', () => {
  it('nomme chaque phase', () => {
    expect(phaseLabel(PHASES.PLANNED, ROLES.SUPER_ADMIN)).toBe('Planifiée')
    expect(phaseLabel(PHASES.IN_PROGRESS, ROLES.SUPER_ADMIN)).toBe('En cours')
    expect(phaseLabel(PHASES.FOLLOW_UP, ROLES.SUPER_ADMIN)).toBe('Suivi post-formation')
    expect(phaseLabel(PHASES.ARCHIVED, ROLES.STAGIAIRE)).toBe('Archivée')
  })

  it('seule la chargée de formation voit « À archiver » ; les autres voient « Terminée »', () => {
    expect(phaseLabel(PHASES.TO_ARCHIVE, ROLES.SUPER_ADMIN)).toBe('À archiver')
    expect(phaseLabel(PHASES.TO_ARCHIVE, ROLES.ADMIN)).toBe('Terminée')
    expect(phaseLabel(PHASES.TO_ARCHIVE, ROLES.STAGIAIRE)).toBe('Terminée')
  })
})

describe('phaseFiltersFor', () => {
  it('propose chaque phase active, libellée selon le rôle', () => {
    expect(phaseFiltersFor(ROLES.SUPER_ADMIN).map(({ label }) => label)).toEqual([
      'Planifiées',
      'En cours',
      'Suivi post-formation',
      'À archiver',
    ])
    expect(phaseFiltersFor(ROLES.ADMIN).map(({ label }) => label)).toEqual([
      'Planifiées',
      'En cours',
      'Suivi post-formation',
      'Terminées',
    ])
  })
})
