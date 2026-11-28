import { describe, expect, it } from 'vitest'
import { STAGIAIRES } from '../../test/accounts'
import { FORMATIONS } from '../../test/formations'
import { ACCOUNT_COLUMNS, formationsCell } from './accountExport'

const headers = ACCOUNT_COLUMNS.map((column) => column.header.value)
// Une ligne du fichier des comptes : le compte et ses formations.
const cells = (account, formations = []) =>
  Object.fromEntries(ACCOUNT_COLUMNS.map((column) => [column.header.value, column.cell({ account, formations })]))

const [lea, omar] = STAGIAIRES
const [psc1, excel, gestes] = FORMATIONS

describe('ACCOUNT_COLUMNS (E3)', () => {
  it('a les colonnes Nom, Prénom, E-mail, Statut du compte, Créé le, Formations, en-têtes en gras', () => {
    expect(headers).toEqual(['Nom', 'Prénom', 'E-mail', 'Statut du compte', 'Créé le', 'Formations'])
    ACCOUNT_COLUMNS.forEach((column) => expect(column.header.fontWeight).toBe('bold'))
  })

  it('reprend le nom, le prénom, l’e-mail et le statut de la liste', () => {
    const row = cells(lea)
    expect(row['Nom'].value).toBe('Petit')
    expect(row['Prénom'].value).toBe('Léa')
    expect(row['E-mail'].value).toBe('lea@adac.test')
    expect(row['Statut du compte'].value).toBe('Actif')
    expect(cells(omar)['Statut du compte'].value).toBe('Jamais activé')
    expect(cells({ ...omar, activated: true })['Statut du compte'].value).toBe('Suspendu')
  })

  it('écrit la date de création comme une date Excel, au jour local', () => {
    const row = cells({ ...lea, createdAt: '2026-01-10T12:00:00Z' })
    expect(row['Créé le']).toEqual({ value: new Date(Date.UTC(2026, 0, 10)), type: Date, format: 'dd/mm/yyyy' })
  })

  it('laisse « Créé le » vide sans date de création', () => {
    expect(cells(lea)['Créé le'].value).toBeUndefined()
  })

  it('remplit « Formations » avec les formations du compte, vide sans formation', () => {
    expect(cells(lea, [psc1])['Formations'].value).toBe('Premiers secours PSC1')
    expect(cells(lea)['Formations'].value).toBeUndefined()
  })
})

describe('formationsCell (E3)', () => {
  it('trie les intitulés, les sépare par « ; » et signale les formations archivées', () => {
    expect(formationsCell([psc1, gestes, excel])).toBe(
      'Excel niveau 1 ; Gestes et postures (archivée) ; Premiers secours PSC1',
    )
  })

  it('rend une chaîne vide sans formation', () => {
    expect(formationsCell([])).toBe('')
  })
})
