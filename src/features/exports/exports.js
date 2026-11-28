import { listAccounts, listUserInscriptions } from '../accounts/api'
import { listFormations } from '../formations/api'
import { sortFormations } from '../formations/listView'
import { ACCOUNT_COLUMNS } from './accountExport'
import { exportFileName, writeExcel } from './exportFile'
import { FORMATION_COLUMNS } from './formationExport'
import { mapWithLimit } from './mapWithLimit'

// Exports Excel de la chargée de formation (E1 à E5). Les données sont relues au clic, sans filtre (E2).

const INSCRIPTIONS_IN_FLIGHT = 4 // E4

const SHEETS = { stagiaires: 'Stagiaires', formateurs: 'Formateurs' }

export async function exportFormations({ today = new Date() } = {}) {
  const formations = await listFormations()
  await writeExcel({
    rows: sortFormations(formations, 'date'),
    columns: FORMATION_COLUMNS,
    sheet: 'Formations',
    fileName: exportFileName('formations', today),
  })
}

const compareText = (a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' })
const byName = (a, b) => compareText(a.nom, b.nom) || compareText(a.prenom, b.prenom)

// Stagiaire : ses inscriptions, une requête par compte (le back n'a pas d'appel groupé), tout ou rien.
async function stagiaireFormations(accounts) {
  const inscriptions = await mapWithLimit(accounts, INSCRIPTIONS_IN_FLIGHT, (account) =>
    listUserInscriptions(account.id),
  )
  return inscriptions.map((list) => list.map((inscription) => inscription.formation))
}

// Formateur : les formations qu'il anime, lues dans une seule liste.
async function formateurFormations(accounts) {
  const formations = await listFormations()
  return accounts.map((account) => formations.filter((formation) => formation.formateur?.id === account.id))
}

export async function exportAccounts(kind, { today = new Date() } = {}) {
  const accounts = [...(await listAccounts(kind))].sort(byName)
  const formationsOf = kind === 'stagiaires' ? stagiaireFormations : formateurFormations
  const formations = await formationsOf(accounts)
  await writeExcel({
    rows: accounts.map((account, index) => ({ account, formations: formations[index] })),
    columns: ACCOUNT_COLUMNS,
    sheet: SHEETS[kind],
    fileName: exportFileName(kind, today),
  })
}
