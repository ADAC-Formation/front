import { useId, useRef, useState } from 'react'
import Alert from '../../../components/atoms/Alert/Alert'
import { useModalFocus } from '../../../hooks/useModalFocus'
import { useSendSupport } from '../../documents/hooks'
import FormationPicker from '../../formations/components/FormationPicker'
import { useFormations } from '../../formations/hooks'
import { sendSummary } from '../sendSummary'
import styles from './SendSupportDialog.module.css'

// Boîte « Envoyer » d'un support (NOTES-08, K5–K7, design D-5) : les formations non archivées du formateur
// propriétaire (`owner`), en cases à cocher ; une copie par formation cochée, puis un récapitulatif des réussites et
// des échecs dans la boîte, qui propose alors « Fermer ». Focus initial sur « Annuler », Échap ferme, le focus
// revient à l'élément qui a ouvert la boîte (useModalFocus). Noms de fichier et intitulés rendus en texte.
const SendSupportDialog = ({ support, owner, onClose }) => {
  const titleId = useId()
  const dialogRef = useRef(null)
  const cancelRef = useRef(null)
  const { data: formations = [] } = useFormations({ status: 'ACTIVE' })
  const send = useSendSupport()
  const [selectedIds, setSelectedIds] = useState([])

  const close = () => !send.isPending && onClose()
  const handleKeyDown = useModalFocus({ dialogRef, initialFocusRef: cancelRef, onCancel: close })

  const submit = (event) => {
    event.preventDefault()
    if (send.isPending || selectedIds.length === 0) return
    const chosen = formations.filter((formation) => selectedIds.includes(formation.id))
    send.mutate({ support, formations: chosen })
  }

  const summary = send.data ? sendSummary(send.data) : null

  return (
    <div className={styles.backdrop}>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Échap et piège du focus de la boîte de dialogue (useModalFocus) */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={styles.dialog}
        onKeyDown={handleKeyDown}
      >
        <h2 id={titleId} className={styles.title}>
          {`Envoyer « ${support.fileName} »`}
        </h2>

        {summary ? (
          <div className={styles.summary}>
            {summary.sentText && <p role="status">{summary.sentText}</p>}
            {summary.failedText && <Alert variant="error">{summary.failedText}</Alert>}
          </div>
        ) : (
          <p className={styles.intro}>
            Une copie du support est déposée dans chaque formation cochée ; ses stagiaires en sont prévenus.
          </p>
        )}

        <form className={styles.form} onSubmit={submit} noValidate>
          {!summary && (
            <FormationPicker
              legend="Formations"
              formateurId={owner.id}
              selectedIds={selectedIds}
              onChange={setSelectedIds}
              empty="Aucune formation active pour ce formateur"
            />
          )}

          <div className={styles.actions}>
            <button ref={cancelRef} type="button" className={styles.cancel} onClick={close}>
              {summary ? 'Fermer' : 'Annuler'}
            </button>
            {!summary && (
              <button type="submit" className={styles.submit} disabled={selectedIds.length === 0 || send.isPending}>
                Envoyer
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

export default SendSupportDialog
