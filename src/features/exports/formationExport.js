import { formateurName, modaliteLabel } from '../formations/formationLabels'
import { dateCell, header, textCell } from './exportFile'

const STATUS_LABELS = { ACTIVE: 'Active', ARCHIVED: 'Archivée' }

// « 2026-03-10 » (LocalDate du back) → date Excel du 10/03/2026.
const localDateCell = (isoDate) => {
  const [year, month, day] = isoDate.split('-').map(Number)
  return dateCell(year, month - 1, day)
}

// Colonnes du fichier des formations (E3). `cell` reçoit une FormationResponse.
export const FORMATION_COLUMNS = [
  { header: header('Intitulé'), cell: (formation) => textCell(formation.intitule), width: 40 },
  { header: header('Catégorie'), cell: (formation) => textCell(formation.category?.nom), width: 25 },
  { header: header('Début'), cell: (formation) => localDateCell(formation.dateDebut), width: 12 },
  { header: header('Fin'), cell: (formation) => localDateCell(formation.dateFin), width: 12 },
  { header: header('Modalité'), cell: (formation) => textCell(modaliteLabel(formation.modalite)), width: 14 },
  { header: header('Statut'), cell: (formation) => textCell(STATUS_LABELS[formation.status] ?? formation.status), width: 12 },
  {
    header: header('Formateur'),
    cell: (formation) => textCell(formation.formateur && formateurName(formation.formateur)),
    width: 25,
  },
  { header: header('Inscrits'), cell: (formation) => ({ value: formation.inscriptionsCount, type: Number }), width: 10 },
]
