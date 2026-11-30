import { useId, useState } from 'react'
import Alert from '../../../components/atoms/Alert/Alert'
import ConfirmDialog from '../../../components/molecules/ConfirmDialog/ConfirmDialog'
import { useCurrentUser } from '../../auth/hooks'
import DocumentDropzone from '../../documents/components/DocumentDropzone'
import DocumentList from '../../documents/components/DocumentList'
import documentStyles from '../../documents/components/Documents.module.css'
import UploadNotices from '../../documents/components/UploadNotices'
import { useDeleteDocument, useDocuments, useDownloadDocument, useUploadDocuments } from '../../documents/hooks'
import { canManageQualifications, canUploadQualification } from '../qualificationRights'
import styles from './QualificationsSection.module.css'

// « Parcours et qualifications » d'un formateur (NOTES-07, indicateur Qualiopi 21 ; V2–V10, design D-5) : CV,
// diplômes, certificats, plusieurs fichiers sans type. `owner` : le compte formateur ; sur son profil, le formateur
// lui-même. Rien n'est rendu ni demandé à qui n'a pas le droit de voir (V4). Les noms de fichiers sont du texte.
const QualificationsSection = ({ owner, className }) => {
  const { user } = useCurrentUser()
  const titleId = useId()
  const allowed = canManageQualifications(user, owner)
  const target = { userId: owner.id }
  const files = useDocuments(target, { enabled: allowed })
  const { upload, isPending: isUploading, result, reset: resetUpload } = useUploadDocuments(target)
  const download = useDownloadDocument()
  const remove = useDeleteDocument()
  const [deleting, setDeleting] = useState(null)
  const [deleted, setDeleted] = useState(false)

  if (!allowed) return null

  const canUpload = canUploadQualification(user, owner)

  const clearMessages = () => {
    resetUpload()
    download.reset()
    remove.reset()
    setDeleted(false)
  }

  const handleFiles = (selected) => {
    clearMessages()
    upload(selected)
  }

  const handleDownload = (document) => {
    clearMessages()
    download.mutate(document)
  }

  const askDelete = (document) => {
    clearMessages()
    setDeleting(document)
  }

  const confirmDelete = () => {
    remove.mutate(deleting.id, {
      onSuccess: () => setDeleted(true),
      onSettled: () => setDeleting(null),
    })
  }

  return (
    <section className={className} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>Parcours et qualifications</h2>
      <p className={styles.help}>
        CV, diplômes, certificats : ces fichiers attestent des compétences du formateur (Qualiopi, indicateur 21).
        Seuls le formateur et la chargée de formation les voient.
      </p>

      <div className={documentStyles.notices}>
        <UploadNotices result={result} />
        {download.isError && <Alert variant="error">{download.error.message}</Alert>}
        {remove.isError && <Alert variant="error">{remove.error.message}</Alert>}
        {deleted && <Alert variant="success">Fichier supprimé</Alert>}
      </div>

      {canUpload ? (
        <div className={documentStyles.upload}>
          <DocumentDropzone onFiles={handleFiles} isPending={isUploading} />
        </div>
      ) : (
        <p className={styles.help}>Le compte est suspendu : aucun nouveau fichier ne peut être déposé.</p>
      )}

      {files.isLoading && <p role="status">Chargement…</p>}

      {files.isError && (
        <div className={documentStyles.errorBox}>
          <Alert variant="error">{files.error.message}</Alert>
          <button type="button" className={documentStyles.actionButton} onClick={() => files.refetch()}>
            Réessayer
          </button>
        </div>
      )}

      {files.data?.length === 0 && <p className={documentStyles.empty}>Aucun fichier pour le moment</p>}

      {files.data?.length > 0 && (
        <DocumentList
          documents={files.data}
          canDelete={() => true}
          onDownload={handleDownload}
          onDelete={askDelete}
          downloadingId={download.isPending ? download.variables.id : null}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Supprimer ce fichier ?"
          confirmLabel="Supprimer"
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
          disabled={remove.isPending}
        >
          {`« ${deleting.fileName} » sera supprimé définitivement. Cette action est irréversible.`}
        </ConfirmDialog>
      )}
    </section>
  )
}

export default QualificationsSection
