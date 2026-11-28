import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FORMATEURS, STAGIAIRES, mockAccountList } from '../../test/accounts'
import { FORMATIONS, mockFormationList, mockUserInscriptions } from '../../test/formations'
import { ACCOUNT_COLUMNS } from './accountExport'
import { exportAccounts, exportFormations } from './exports'
import { FORMATION_COLUMNS } from './formationExport'

// L'écrivain est mocké : on vérifie les lignes et les options qu'il reçoit (E2, E3).
const toFile = vi.fn().mockResolvedValue(undefined)
const writeExcelFile = vi.fn(() => ({ toFile }))
vi.mock('write-excel-file/browser', () => ({ default: (...args) => writeExcelFile(...args) }))

const TODAY = new Date(2026, 10, 28, 10, 0)
const written = () => {
  const [rows, options] = writeExcelFile.mock.calls[0]
  return { rows, options, fileName: toFile.mock.calls[0][0] }
}
const queryOf = (url) => new URL(url).search

const [psc1, excel, gestes] = FORMATIONS
const [lea, omar] = STAGIAIRES
const [anne, paul] = FORMATEURS

beforeEach(() => {
  toFile.mockClear()
  writeExcelFile.mockClear()
})

describe('exportFormations', () => {
  it('relit toutes les formations (sans ?status) et les écrit par date de début', async () => {
    const calls = mockFormationList()
    await exportFormations({ today: TODAY })
    expect(calls.urls.map(queryOf)).toEqual([''])
    const { rows, options, fileName } = written()
    expect(rows.map((formation) => formation.id)).toEqual([gestes.id, excel.id, psc1.id])
    expect(options).toEqual({ columns: FORMATION_COLUMNS, sheet: 'Formations', stickyRowsCount: 1 })
    expect(fileName).toBe('formations-2026-11-28.xlsx')
  })
})

describe('exportAccounts — stagiaires', () => {
  it('relit tous les stagiaires (sans ?active), avec les formations de chacun, triés par nom puis prénom', async () => {
    const accounts = mockAccountList('stagiaires', STAGIAIRES)
    const leaCalls = mockUserInscriptions(lea.id, [{ id: 1, formation: psc1 }, { id: 2, formation: gestes }])
    const omarCalls = mockUserInscriptions(omar.id, [])
    await exportAccounts('stagiaires', { today: TODAY })

    expect(accounts.urls.map(queryOf)).toEqual([''])
    expect(leaCalls.count).toBe(1)
    expect(omarCalls.count).toBe(1)
    const { rows, options, fileName } = written()
    expect(rows).toEqual([
      { account: omar, formations: [] },
      { account: lea, formations: [psc1, gestes] },
    ])
    expect(options).toEqual({ columns: ACCOUNT_COLUMNS, sheet: 'Stagiaires', stickyRowsCount: 1 })
    expect(fileName).toBe('stagiaires-2026-11-28.xlsx')
  })

  it('trie par prénom à nom égal', async () => {
    const homonym = { ...lea, id: 22, prenom: 'Ana', email: 'ana@adac.test' }
    mockAccountList('stagiaires', [lea, homonym])
    mockUserInscriptions(lea.id, [])
    mockUserInscriptions(homonym.id, [])
    await exportAccounts('stagiaires', { today: TODAY })
    expect(written().rows.map(({ account }) => account.prenom)).toEqual(['Ana', 'Léa'])
  })

  it('n’écrit aucun fichier si les inscriptions d’un stagiaire ne se chargent pas (E4, tout ou rien)', async () => {
    mockAccountList('stagiaires', STAGIAIRES)
    mockUserInscriptions(lea.id, [])
    mockUserInscriptions(omar.id, [], { errorStatus: 500 })
    await expect(exportAccounts('stagiaires', { today: TODAY })).rejects.toBeTruthy()
    expect(writeExcelFile).not.toHaveBeenCalled()
  })
})

describe('exportAccounts — formateurs', () => {
  it('écrit pour chaque formateur les formations qu’il anime, lues dans GET /formations', async () => {
    mockAccountList('formateurs', FORMATEURS)
    const formations = mockFormationList([
      { ...psc1, formateur: anne },
      { ...excel, formateur: anne },
      { ...gestes, formateur: null },
    ])
    const inscriptions = mockUserInscriptions(anne.id, [])
    await exportAccounts('formateurs', { today: TODAY })

    expect(formations.urls.map(queryOf)).toEqual([''])
    expect(inscriptions.count).toBe(0)
    const { rows, options, fileName } = written()
    expect(rows).toEqual([
      { account: paul, formations: [] },
      { account: anne, formations: [{ ...psc1, formateur: anne }, { ...excel, formateur: anne }] },
    ])
    expect(options.sheet).toBe('Formateurs')
    expect(fileName).toBe('formateurs-2026-11-28.xlsx')
  })
})
