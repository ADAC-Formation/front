import { BellRing } from 'lucide-react'
import { useState } from 'react'
import { reminderCandidates } from '../documentReminders'
import { useInscriptionsDocuments } from '../hooks'
import styles from './Documents.module.css'
import MissingDocumentsReminderDialog from './MissingDocumentsReminderDialog'

const stagiaires = (count) => `${count} stagiaire${count > 1 ? 's' : ''}`

// Bouton « Relancer les documents manquants » en tête de « Documents stagiaires » (NOTES-23), pour la chargée de
// formation et le formateur. Visible seulement quand tous les dépôts sont lus et qu'au moins un inscrit a une pièce
// manquante. Les dépôts viennent du même cache que les blocs des inscrits : aucun appel de plus.
const MissingDocumentsReminder = ({ formation, inscriptions, types }) => {
  const documents = useInscriptionsDocuments(inscriptions.map(({ id }) => id))
  const [open, setOpen] = useState(false)
  const [sentCount, setSentCount] = useState(null)

  const candidates =
    documents.isSettled && !documents.hasError ? reminderCandidates(inscriptions, types, documents.byInscription) : []

  return (
    <div className={styles.reminder}>
      {candidates.length > 0 && (
        <button
          type="button"
          className={styles.actionButton}
          onClick={() => {
            setSentCount(null)
            setOpen(true)
          }}
        >
          <BellRing size={18} aria-hidden="true" />
          Relancer les documents manquants
        </button>
      )}

      {sentCount !== null && (
        <p role="status" className={styles.reminderStatus}>
          Relance envoyée à {stagiaires(sentCount)}.
        </p>
      )}

      {open && (
        <MissingDocumentsReminderDialog
          formation={formation}
          candidates={candidates}
          onCancel={() => setOpen(false)}
          onSent={(count) => {
            setOpen(false)
            setSentCount(count)
          }}
        />
      )}
    </div>
  )
}

export default MissingDocumentsReminder
