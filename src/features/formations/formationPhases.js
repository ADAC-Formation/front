import { ROLES } from '../../utils/roles'

// Phases d'une formation (NOTES-22, F27). Le back n'enregistre que ACTIVE / ARCHIVED ; les phases d'une
// formation active se calculent à partir de ses dates, au jour local. Après la fin, l'ADAC suit le
// stagiaire pendant 6 mois (évaluations à froid, A10 / A40 / D11) : la formation reste modifiable tout ce
// temps, puis la chargée de formation est invitée à l'archiver.

export const FOLLOW_UP_MONTHS = 6

export const PHASES = {
  PLANNED: 'PLANNED',
  IN_PROGRESS: 'IN_PROGRESS',
  FOLLOW_UP: 'FOLLOW_UP',
  TO_ARCHIVE: 'TO_ARCHIVE',
  ARCHIVED: 'ARCHIVED',
}

const pad = (value) => String(value).padStart(2, '0')

// Jour local au format des `LocalDate` du back (« 2026-03-10 ») : ces chaînes se comparent telles quelles.
export const toIsoDay = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const todayIsoDay = () => toIsoDay(new Date())

// Dernier jour du suivi : date de fin + 6 mois, ramenée au dernier jour du mois si besoin (31 août → 28 février).
export function followUpEnd(dateFin) {
  const [year, month, day] = dateFin.split('-').map(Number)
  const monthIndex = month - 1 + FOLLOW_UP_MONTHS
  const targetYear = year + Math.floor(monthIndex / 12)
  const targetMonth = monthIndex % 12
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate()
  return `${targetYear}-${pad(targetMonth + 1)}-${pad(Math.min(day, lastDay))}`
}

export function formationPhase(formation, today) {
  if (formation.status === 'ARCHIVED') return PHASES.ARCHIVED
  if (today < formation.dateDebut) return PHASES.PLANNED
  if (today <= formation.dateFin) return PHASES.IN_PROGRESS
  if (today <= followUpEnd(formation.dateFin)) return PHASES.FOLLOW_UP
  return PHASES.TO_ARCHIVE
}

// « À archiver » est une invitation pour la chargée de formation, seule à pouvoir archiver ;
// pour le formateur et le stagiaire, la formation est simplement terminée.
const isArchiver = (role) => role === ROLES.SUPER_ADMIN

const LABELS = {
  [PHASES.PLANNED]: 'Planifiée',
  [PHASES.IN_PROGRESS]: 'En cours',
  [PHASES.FOLLOW_UP]: 'Suivi post-formation',
  [PHASES.ARCHIVED]: 'Archivée',
}

export const phaseLabel = (phase, role) =>
  phase === PHASES.TO_ARCHIVE ? (isArchiver(role) ? 'À archiver' : 'Terminée') : LABELS[phase]

// Options du filtre « Phase » de la liste des formations actives.
export const phaseFiltersFor = (role) => [
  { value: PHASES.PLANNED, label: 'Planifiées' },
  { value: PHASES.IN_PROGRESS, label: 'En cours' },
  { value: PHASES.FOLLOW_UP, label: 'Suivi post-formation' },
  { value: PHASES.TO_ARCHIVE, label: isArchiver(role) ? 'À archiver' : 'Terminées' },
]
