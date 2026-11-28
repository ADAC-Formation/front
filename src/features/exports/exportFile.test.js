import { beforeEach, describe, expect, it, vi } from 'vitest'
import { exportFileName, writeExcel } from './exportFile'

// La bibliothèque est mockée : le vrai contenu du .xlsx est vérifié au passage manuel (comme F18).
const toFile = vi.fn().mockResolvedValue(undefined)
const writeExcelFile = vi.fn(() => ({ toFile }))
vi.mock('write-excel-file/browser', () => ({ default: (...args) => writeExcelFile(...args) }))

beforeEach(() => {
  toFile.mockClear()
  writeExcelFile.mockClear()
})

describe('exportFileName (E5)', () => {
  it('ajoute la date locale du jour, au format AAAA-MM-JJ', () => {
    expect(exportFileName('formations', new Date(2026, 10, 28, 23, 30))).toBe('formations-2026-11-28.xlsx')
  })

  it('complète le mois et le jour par un zéro', () => {
    expect(exportFileName('stagiaires', new Date(2026, 0, 5, 8, 0))).toBe('stagiaires-2026-01-05.xlsx')
  })
})

describe('writeExcel', () => {
  it('écrit une feuille nommée, en-tête figé, sous le nom donné', async () => {
    const rows = [{ id: 1 }]
    const columns = [{ header: { value: 'Id' }, cell: (row) => ({ value: row.id }) }]
    await writeExcel({ rows, columns, sheet: 'Formations', fileName: 'formations-2026-11-28.xlsx' })
    expect(writeExcelFile).toHaveBeenCalledWith(rows, { columns, sheet: 'Formations', stickyRowsCount: 1 })
    expect(toFile).toHaveBeenCalledWith('formations-2026-11-28.xlsx')
  })
})
