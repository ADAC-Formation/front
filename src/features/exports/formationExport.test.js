import { describe, expect, it } from 'vitest'
import { FORMATIONS } from '../../test/formations'
import { FORMATION_COLUMNS } from './formationExport'

const headers = FORMATION_COLUMNS.map((column) => column.header.value)
const cells = (formation) =>
  Object.fromEntries(FORMATION_COLUMNS.map((column) => [column.header.value, column.cell(formation)]))

const [psc1, excel, gestes] = FORMATIONS

describe('FORMATION_COLUMNS (E3)', () => {
  it('a les colonnes Intitulé, Catégorie, Début, Fin, Modalité, Statut, Formateur, Inscrits, en-têtes en gras', () => {
    expect(headers).toEqual(['Intitulé', 'Catégorie', 'Début', 'Fin', 'Modalité', 'Statut', 'Formateur', 'Inscrits'])
    FORMATION_COLUMNS.forEach((column) => expect(column.header.fontWeight).toBe('bold'))
  })

  it('écrit les dates en vraies dates Excel (jj/mm/aaaa), à minuit UTC du jour (aucun décalage de fuseau)', () => {
    const row = cells(excel)
    expect(row['Début']).toEqual({ value: new Date(Date.UTC(2026, 1, 2)), type: Date, format: 'dd/mm/yyyy' })
    expect(row['Fin']).toEqual({ value: new Date(Date.UTC(2026, 1, 3)), type: Date, format: 'dd/mm/yyyy' })
  })

  it('reprend les libellés de l’écran : « Distanciel » pour VISIO, statut « Active »', () => {
    const row = cells(excel)
    expect(row['Intitulé'].value).toBe('Excel niveau 1')
    expect(row['Catégorie'].value).toBe('Numérique')
    expect(row['Modalité'].value).toBe('Distanciel')
    expect(row['Statut'].value).toBe('Active')
    expect(row['Formateur'].value).toBe('Paul Durand')
  })

  it('marque une formation archivée « Archivée »', () => {
    expect(cells(gestes)['Statut'].value).toBe('Archivée')
    expect(cells(gestes)['Modalité'].value).toBe('Mixte')
  })

  it('écrit le nombre d’inscrits comme un nombre', () => {
    expect(cells(psc1)['Inscrits']).toEqual({ value: 2, type: Number })
  })

  it('laisse vides la catégorie et le formateur absents', () => {
    const row = cells({ ...psc1, category: null, formateur: null })
    expect(row['Catégorie'].value).toBeUndefined()
    expect(row['Formateur'].value).toBeUndefined()
  })
})
