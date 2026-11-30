import { useState } from 'react'
import { Link, useParams } from 'react-router'
import Alert from '../../../components/atoms/Alert/Alert'
import BackButton from '../../../components/molecules/BackButton/BackButton'
import ConfirmDialog from '../../../components/molecules/ConfirmDialog/ConfirmDialog'
import { ROLES, roleLabels } from '../../../utils/roles'
import { useCurrentUser } from '../../auth/hooks'
import StagiaireDocumentsSection from '../../documents/components/StagiaireDocumentsSection'
import StagiaireFormationsSection from '../../formations/components/StagiaireFormationsSection'
import QualificationsSection from '../../qualifications/components/QualificationsSection'
import SupportsSection from '../../supports/components/SupportsSection'
import {
  ACCOUNT_KINDS,
  ACCOUNT_STATUS,
  accountStatus,
  accountStatusLabels,
  activationCodeSentMessage,
  canManageAccounts,
  fullName,
} from '../accountKinds'
import AccountNotFound from '../components/AccountNotFound'
import AccountNotice from '../components/AccountNotice'
import { useAccount, useResendActivation, useSetAccountActive } from '../hooks'
import { canWriteToAccount } from '../../messagerie/recipients'
import { useRecipients } from '../../messagerie/useRecipients'
import styles from './AccountPages.module.css'
import { PageShell } from '../../../templates/PageShell/PageShell'

// Détail d'un compte. La chargée de formation peut le modifier, le suspendre ou le réactiver ;
// le formateur le consulte seulement (D54). Tout le contenu est rendu en texte. La fiche d'un formateur montre son
// « Parcours et qualifications » à la chargée de formation seulement (NOTES-07, V4, V10).
const AccountDetailPage = ({ kind }) => {
  const config = ACCOUNT_KINDS[kind]
  const { id } = useParams()
  const { user } = useCurrentUser()
  const canManage = canManageAccounts(user)
  const [confirming, setConfirming] = useState(false)

  const { data: account, isLoading, isError, error, refetch } = useAccount(id)
  const setActive = useSetAccountActive()
  const resend = useResendActivation()
  // Le formateur n'écrit qu'aux stagiaires de ses formations : sa liste de destinataires décide du bouton.
  const { recipients } = useRecipients({ enabled: Boolean(account) && user?.role === ROLES.ADMIN })

  if (isLoading) {
    return (
      <PageShell className={styles.page}>
        <p role="status">Chargement…</p>
      </PageShell>
    )
  }

  if (isError) {
    return error.status === 404 ? (
      <AccountNotFound backPath={config.basePath} backLabel={`Retour aux ${config.title.toLowerCase()}`} />
    ) : (
      <PageShell className={styles.page}>
        <Alert variant="error">{error.message}</Alert>
        <button type="button" className={styles.submitButton} onClick={() => refetch()}>
          Réessayer
        </button>
      </PageShell>
    )
  }

  const canMessage = canWriteToAccount(user, account, recipients)
  const status = accountStatus(account)

  const changeStatus = (active) => {
    setActive.reset()
    setActive.mutate({ id: account.id, active }, { onSettled: () => setConfirming(false) })
  }

  return (
    <PageShell className={styles.page}>
      <BackButton to={config.basePath}>Retour aux {config.title.toLowerCase()}</BackButton>

      <div className={styles.header}>
        <h1 className={styles.title}>{fullName(account)}</h1>
        {canManage && (
          <Link className={styles.createButton} to={`${config.basePath}/${account.id}/modifier`}>
            Modifier
          </Link>
        )}
      </div>

      <div className={styles.notices}>
        <AccountNotice />
        {setActive.error && <Alert variant="error">{setActive.error.message}</Alert>}
        {resend.error && <Alert variant="error">{resend.error.message}</Alert>}
        {resend.isSuccess && <Alert variant="success">{activationCodeSentMessage(account)}</Alert>}
      </div>

      <section className={styles.card}>
        <dl className={styles.definition}>
          <dt>E-mail</dt>
          <dd>{account.email}</dd>
          <dt>Rôle</dt>
          <dd>{roleLabels[account.role] ?? account.role}</dd>
          <dt>Statut</dt>
          <dd>{accountStatusLabels[status]}</dd>
        </dl>

        {(canManage || canMessage) && (
          <div className={styles.actions}>
            {canMessage && (
              <Link className={styles.secondaryButton} to={`/messages/${account.id}`}>
                Envoyer un message
              </Link>
            )}
            {canManage && (status === ACCOUNT_STATUS.NEVER_ACTIVATED ? (
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => {
                  resend.reset()
                  resend.mutate({ email: account.email })
                }}
                disabled={resend.isPending}
              >
                Renvoyer le code d'activation
              </button>
            ) : account.isActive ? (
              <button type="button" className={styles.secondaryButton} onClick={() => setConfirming(true)}>
                Suspendre
              </button>
            ) : (
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => changeStatus(true)}
                disabled={setActive.isPending}
              >
                Réactiver
              </button>
            ))}
          </div>
        )}
      </section>

      {kind === 'formateurs' && canManage && <QualificationsSection owner={account} className={styles.card} />}
      {kind === 'formateurs' && canManage && <SupportsSection owner={account} className={styles.card} />}

      {kind === 'stagiaires' && (
        <>
          <StagiaireFormationsSection stagiaire={account} canManage={canManage} className={styles.card} />
          <StagiaireDocumentsSection stagiaireId={account.id} className={styles.card} />
        </>
      )}

      {confirming && (
        <ConfirmDialog
          title="Suspendre ce compte ?"
          confirmLabel="Suspendre"
          onConfirm={() => changeStatus(false)}
          onCancel={() => setConfirming(false)}
          disabled={setActive.isPending}
        >
          {`${fullName(account)} ne pourra plus se connecter tant que le compte est suspendu.`}
        </ConfirmDialog>
      )}
    </PageShell>
  )
}

export default AccountDetailPage
