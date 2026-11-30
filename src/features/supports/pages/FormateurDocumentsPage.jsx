import BackButton from '../../../components/molecules/BackButton/BackButton'
import Tabs from '../../../components/molecules/Tabs/Tabs'
import { PageShell } from '../../../templates/PageShell/PageShell'
import { useCurrentUser } from '../../auth/hooks'
import DocumentsSummary from '../../documents/components/DocumentsSummary'
import QualificationsSection from '../../qualifications/components/QualificationsSection'
import SupportsSection from '../components/SupportsSection'
import styles from './FormateurDocumentsPage.module.css'

// « Mes documents » du formateur (NOTES-08, K1, K2, K9 ; route réservée au rôle ADMIN) : tous ses fichiers au même
// endroit, en trois onglets, le premier ouvert. Les titres des sections sont masqués visuellement : l'onglet les
// annonce déjà (même règle que le détail d'une formation, G34).
const FormateurDocumentsPage = () => {
  const { user } = useCurrentUser()

  const tabs = user && [
    {
      id: 'qualifications',
      label: 'Parcours et qualifications',
      panel: <QualificationsSection owner={user} titleClassName={styles.srOnly} />,
    },
    {
      id: 'supports',
      label: 'Supports à envoyer',
      panel: <SupportsSection owner={user} titleClassName={styles.srOnly} />,
    },
    {
      id: 'envoyes',
      label: 'Envoyés dans mes formations',
      panel: <DocumentsSummary user={user} title="Envoyés dans mes formations" titleClassName={styles.srOnly} />,
    },
  ]

  return (
    <PageShell className={styles.page}>
      <BackButton to="/admin/gestion" />
      <h1 className={styles.title}>Mes documents</h1>
      {tabs && <Tabs label="Mes documents" tabs={tabs} className={styles.tabs} />}
    </PageShell>
  )
}

export default FormateurDocumentsPage
