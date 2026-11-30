import { Send } from 'lucide-react'
import { useId, useState } from 'react'
import Alert from '../../../components/atoms/Alert/Alert'
import ConfirmDialog from '../../../components/molecules/ConfirmDialog/ConfirmDialog'
import { useCurrentUser } from '../../auth/hooks'
import DocumentDropzone from '../../documents/components/DocumentDropzone'
import DocumentList from '../../documents/components/DocumentList'
import documentStyles from '../../documents/components/Documents.module.css'
import UploadNotices from '../../documents/components/UploadNotices'
import { useDeleteDocument, useDocuments, useDownloadDocument, useUploadDocuments } from '../../documents/hooks'
import { canManageSupports, canSendSupport, canUploadSupport } from '../supportRights'
import SendSupportDialog from './SendSupportDialog'
import styles from './SupportsSection.module.css'

// « Supports à envoyer » d'un formateur (NOTES-08, K2–K9, design D-5) : les fichiers qu'il garde sur son compte pour
// les envoyer, en copie, dans ses formations. `owner` : le compte formateur ; sur « Mes documents », le formateur
// lui-même. Rien n'est rendu ni demandé à qui n'a pas le droit de voir (K3). Les noms de fichiers sont du texte.
// `titleClassName` : habillage du titre (masqué visuellement dans un onglet de « Mes documents », G34).
const SupportsSection = ({ owner, className, titleClassName = styles.title }) => {
  const { user } = useCurrentUser()
  const titleId = useId()
  const allowed = canManageSupports(user, owner)
  const target = { userId: owner.id, category: 'LIBRARY' }
  const files = useDocuments(target, { enabled: allowed })
  const { upload, isPending: isUploading, result, reset: resetUpload } = useUploadDocuments(target)
  const download = useDownloadDocument()
  const remove = useDeleteDocument()
  const [deleting, setDeleting] = useState(null)
  const [deleted, setDeleted] = useState(false)
  const [sending, setSending] = useState(null)

  if (!allowed) return null

  const canUpload = canUploadSupport(user, owner)
  const canSend = canSendSupport(user, owner)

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

  const sendAction = (document) =>
    canSend && (
      <button
        type="button"
        className={documentStyles.actionButton}
        aria-label={`Envoyer ${document.fileName}`}
        onClick={() => {
          clearMessages()
          setSending(document)
        }}
      >
        <Send size={16} aria-hidden="true" />
        Envoyer
      </button>
    )

  return (
    <section className={className} aria-labelledby={titleId}>
      <h2 id={titleId} className={titleClassName}>Supports à envoyer</h2>

      <div className={documentStyles.notices}>
        <UploadNotices result={result} />
        {download.isError && <Alert variant="error">{download.error.message}</Alert>}
        {remove.isError && <Alert variant="error">{remove.error.message}</Alert>}
        {deleted && <Alert variant="success">Support supprimé</Alert>}
      </div>

      {canUpload ? (
        <div className={documentStyles.upload}>
          <DocumentDropzone onFiles={handleFiles} isPending={isUploading} />
        </div>
      ) : (
        <p className={styles.help}>Le compte est suspendu : aucun nouveau support ne peut être déposé.</p>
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

      {files.data?.length === 0 && <p className={documentStyles.empty}>Aucun support pour le moment</p>}

      {files.data?.length > 0 && (
        <DocumentList
          documents={files.data}
          canDelete={() => true}
          onDownload={handleDownload}
          onDelete={askDelete}
          downloadingId={download.isPending ? download.variables.id : null}
          renderActions={sendAction}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Supprimer ce support ?"
          confirmLabel="Supprimer"
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
          disabled={remove.isPending}
        >
          {`« ${deleting.fileName} » sera supprimé définitivement. Les copies déjà envoyées dans des formations restent en place.`}
        </ConfirmDialog>
      )}

      {sending && <SendSupportDialog support={sending} owner={owner} onClose={() => setSending(null)} />}
    </section>
  )
}

export default SupportsSection
