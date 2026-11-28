import { accountStatus, accountStatusLabels } from '../accounts/accountKinds'
import { dateCell, header, textCell } from './exportFile'

// « Excel niveau 1 ; Gestes et postures (archivée) » : intitulés par ordre alphabétique (E3).
export function formationsCell(formations) {
  return formations
    .map((formation) => (formation.status === 'ARCHIVED' ? `${formation.intitule} (archivée)` : formation.intitule))
    .sort((a, b) => a.localeCompare(b, 'fr'))
    .join(' ; ')
}

// `createdAt` (OffsetDateTime) → date Excel du jour local, comme l'écran.
const createdAtCell = (createdAt) => {
  if (!createdAt) return { value: undefined }
  const date = new Date(createdAt)
  return dateCell(date.getFullYear(), date.getMonth(), date.getDate())
}

// Colonnes du fichier des stagiaires ou des formateurs (E3). `cell` reçoit `{ account, formations }`.
export const ACCOUNT_COLUMNS = [
  { header: header('Nom'), cell: ({ account }) => textCell(account.nom), width: 20 },
  { header: header('Prénom'), cell: ({ account }) => textCell(account.prenom), width: 20 },
  { header: header('E-mail'), cell: ({ account }) => textCell(account.email), width: 32 },
  {
    header: header('Statut du compte'),
    cell: ({ account }) => textCell(accountStatusLabels[accountStatus(account)]),
    width: 16,
  },
  { header: header('Créé le'), cell: ({ account }) => createdAtCell(account.createdAt), width: 12 },
  { header: header('Formations'), cell: ({ formations }) => textCell(formationsCell(formations)), width: 60 },
]
