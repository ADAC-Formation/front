// Écriture d'un fichier Excel d'export (E1) : une feuille, en-tête figé. La bibliothèque est importée au clic
// seulement, pour rester hors du bundle d'entrée (D59).

const pad = (number) => String(number).padStart(2, '0')

// « formations » → « formations-2026-11-28.xlsx » (date locale du jour, E5).
export function exportFileName(base, date = new Date()) {
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  return `${base}-${day}.xlsx`
}

export async function writeExcel({ rows, columns, sheet, fileName }) {
  const { default: writeExcelFile } = await import('write-excel-file/browser')
  await writeExcelFile(rows, { columns, sheet, stickyRowsCount: 1 }).toFile(fileName)
}

// Cellules partagées par les exports.
export const header = (value) => ({ value, fontWeight: 'bold' })
export const textCell = (value) => ({ value: value || undefined })

// Date Excel à minuit UTC du jour : la bibliothèque compte en UTC, la cellule montre donc ce jour-là quel que
// soit le fuseau horaire.
export const dateCell = (year, monthIndex, day) => ({
  value: new Date(Date.UTC(year, monthIndex, day)),
  type: Date,
  format: 'dd/mm/yyyy',
})
