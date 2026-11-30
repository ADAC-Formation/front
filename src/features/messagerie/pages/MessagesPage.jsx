import { useEffect, useState } from 'react'
import { Archive, ArchiveRestore, Search } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import Alert from '../../../components/atoms/Alert/Alert'
import BackButton from '../../../components/molecules/BackButton/BackButton'
import { MANAGEMENT_ROLES, ROLES, roleLabels } from '../../../utils/roles'
import { PageShell } from '../../../templates/PageShell/PageShell'
import { useCurrentUser } from '../../auth/hooks'
import ConversationList from '../components/ConversationList'
import MessageComposer from '../components/MessageComposer'
import NewConversation from '../components/NewConversation'
import Thread from '../components/Thread'
import { archivedUnreadCount, formationOptions } from '../conversationFilters'
import { useConversations, useSetConversationArchived, useThread } from '../hooks'
import { displayName } from '../messageLabels'
import { canWriteTo } from '../recipients'
import { useRecipients } from '../useRecipients'
import styles from './MessagesPage.module.css'

// Nom de l'interlocuteur : liste des conversations, sinon messages du fil, sinon destinataires.
function participantName(userId, { conversations, messages, recipients, me }) {
  const id = Number(userId)
  const fromConversation = conversations?.find((c) => c.conversationId === id)?.participant
  const fromMessages = messages
    ?.flatMap((message) => [message.sender, ...message.recipients])
    .find((person) => person?.id === id && person.id !== me?.id)
  const person = fromConversation ?? fromMessages ?? recipients.find((r) => r.id === id)
  return person ? displayName(person) : 'Conversation'
}

const ARCHIVE_LABELS = {
  archive: { action: 'Archiver', done: 'Conversation archivée', failed: "Impossible d'archiver la conversation." },
  unarchive: {
    action: 'Désarchiver',
    done: 'Conversation remise dans la liste',
    failed: 'Impossible de désarchiver la conversation.',
  },
}

const archiveLabels = (archived) => ARCHIVE_LABELS[archived ? 'archive' : 'unarchive']

// « Archiver » / « Désarchiver » dans l'en-tête du fil (NOTES-20, H25) : propre à l'utilisateur, l'interlocuteur
// n'en sait rien. Seulement pour une conversation de la liste (rien à ranger avant le premier message).
const ArchiveControl = ({ conversation }) => {
  const { mutate, isPending, isSuccess, isError, variables } = useSetConversationArchived()
  const wantsArchived = !conversation.archived
  const Icon = wantsArchived ? Archive : ArchiveRestore
  const result = variables ? archiveLabels(variables.archived) : null

  return (
    <>
      <button
        type="button"
        className={styles.archiveButton}
        disabled={isPending}
        onClick={() => mutate({ conversationId: conversation.conversationId, archived: wantsArchived })}
      >
        <Icon size={16} aria-hidden="true" />
        {archiveLabels(wantsArchived).action}
      </button>
      <p role="status" className={styles.srOnly}>
        {isSuccess ? result.done : ''}
      </p>
      {isError && (
        <div className={styles.archiveError}>
          <Alert>{result.failed}</Alert>
        </div>
      )}
    </>
  )
}

// Volet de droite pour `/messages/:userId` (décisions H1, H8). L'appelant fournit `key={userId}`.
const ThreadPane = ({ userId }) => {
  const { user } = useCurrentUser()
  const thread = useThread(userId)
  const { data: conversations } = useConversations()
  const conversation = conversations?.find((c) => String(c.conversationId) === String(userId))
  const { recipients, isLoading: isCheckingRights, isError: rightsFailed, refetch } = useRecipients()

  const messages = thread.data
  const canWrite = canWriteTo(recipients, userId)
  const hasMessages = (messages?.length ?? 0) > 0
  const threadMissing =
    (thread.isError && thread.error.status === 404) || (messages !== undefined && !hasMessages)

  // Personne à qui l'on ne peut pas écrire et aucun historique : rien à montrer.
  if (!canWrite && !isCheckingRights && !rightsFailed && threadMissing) {
    return (
      <div className={styles.notFound}>
        <div className={styles.backSlot}>
          <BackButton to="/messages">Retour aux conversations</BackButton>
        </div>
        <p role="status">Conversation introuvable</p>
      </div>
    )
  }

  let footer = null
  if (isCheckingRights) {
    footer = <p role="status">Vérification des droits d&apos;écriture…</p>
  } else if (rightsFailed) {
    footer = (
      <div className={styles.feedback}>
        <Alert>Impossible de vérifier vos droits d&apos;écriture.</Alert>
        <button type="button" className={styles.retry} onClick={refetch}>
          Réessayer
        </button>
      </div>
    )
  } else if (canWrite) {
    footer = <MessageComposer recipientId={Number(userId)} />
  } else if (hasMessages) {
    footer = <p className={styles.readOnly}>Vous ne pouvez pas écrire à cette personne</p>
  }

  return (
    <div className={styles.thread}>
      <div className={styles.backSlot}>
        <BackButton to="/messages">Retour aux conversations</BackButton>
      </div>
      <div className={styles.threadHeader}>
        <h2 className={styles.threadTitle}>
          {participantName(userId, { conversations, messages, recipients, me: user })}
        </h2>
        {conversation && <ArchiveControl conversation={conversation} />}
      </div>
      <Thread userId={userId} />
      {footer}
    </div>
  )
}

// Filtres de la liste, présentés comme les pastilles des autres pages.
const FILTERS = [
  { value: 'all', label: 'Toutes', color: 'var(--color-blue)' },
  { value: 'unread', label: 'Non lues', color: 'var(--color-red)' },
  { value: 'archived', label: 'Archivées', color: 'var(--color-grey)' },
]

const unreadHint = (count) => `· ${count} ${count === 1 ? 'non lu' : 'non lus'}`

const ROLE_OPTIONS = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.STAGIAIRE]

// Filtre « Formation » (NOTES-06) : chargée de formation et formateur, d'après les formations des interlocuteurs
// renvoyées par le back ; absent tant qu'aucune conversation n'en a.
const FormationFilter = ({ value, onChange }) => {
  const { data: conversations } = useConversations()
  const { current, archived } = formationOptions(conversations)
  if (current.length === 0 && archived.length === 0) return null

  const options = (list) =>
    list.map(({ id, intitule }) => (
      <option key={id} value={String(id)}>
        {intitule}
      </option>
    ))

  return (
    <div className={`${styles.sortContainer} ${styles.formationFilter}`}>
      <label htmlFor="conversations-formation">Formation :</label>
      <select id="conversations-formation" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="all">Toutes les formations</option>
        {current.length > 0 && <optgroup label="En cours et à venir">{options(current)}</optgroup>}
        {archived.length > 0 && <optgroup label="Archivées">{options(archived)}</optgroup>}
      </select>
    </div>
  )
}

const sentLabel = (count) => `Message envoyé à ${count} ${count === 1 ? 'destinataire' : 'destinataires'}`

const MessagesPage = () => {
  const { userId } = useParams()
  const { user } = useCurrentUser()
  // Après un envoi groupé, la page de composition revient ici avec le nombre de destinataires (H16). Lu une
  // fois puis effacé de l'historique : un rechargement ou un retour arrière ne réaffiche pas la confirmation.
  const location = useLocation()
  const navigate = useNavigate()
  const [groupSent] = useState(() => location.state?.groupSent)
  useEffect(() => {
    if (location.state?.groupSent !== undefined) navigate(location.pathname, { replace: true, state: null })
  }, [location.pathname, location.state, navigate])
  const canWriteToGroups = MANAGEMENT_ROLES.includes(user?.role)
  const [filter, setFilter] = useState('all')
  const [role, setRole] = useState('all')
  const [formation, setFormation] = useState('all')
  const [search, setSearch] = useState('')
  const [creating, setCreating] = useState(false)
  // Non lus rangés dans « Archivées » : la pastille les annonce, « Non lues » ne les montrant pas (H25).
  const { data: conversations } = useConversations()
  const archivedUnread = archivedUnreadCount(conversations)

  return (
    <PageShell className={styles.page}>
      <BackButton to="/" />

      <div className={styles.header}>
        <h1 className={styles.title}>Messages</h1>
        <div className={styles.actions}>
          {canWriteToGroups && (
            <Link to="/messages/groupe" className={styles.createButton}>
              Message groupé
            </Link>
          )}
          <button
            type="button"
            className={styles.createButton}
            aria-expanded={creating}
            onClick={() => setCreating((current) => !current)}
          >
            Nouvelle conversation
          </button>
        </div>
      </div>

      {groupSent !== undefined && (
        <div className={styles.notice}>
          <Alert variant="success">{sentLabel(groupSent)}</Alert>
        </div>
      )}

      <section className={styles.toolbar}>
        <div className={styles.searchContainer}>
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            aria-label="Rechercher une personne"
            placeholder="Rechercher une personne…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className={styles.sortContainer}>
          <label htmlFor="conversations-role">Rôle :</label>
          <select id="conversations-role" value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="all">Tous les rôles</option>
            {ROLE_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {roleLabels[value]}
              </option>
            ))}
          </select>
        </div>

        {canWriteToGroups && <FormationFilter value={formation} onChange={setFormation} />}
      </section>

      <fieldset className={styles.filters}>
        <legend className={styles.srOnly}>Conversations affichées</legend>
        {FILTERS.map(({ value, label, color }) => (
          <label key={value} className={styles.pill} style={{ '--pill-color': color }}>
            <input
              type="radio"
              name="conversations-filter"
              value={value}
              checked={filter === value}
              onChange={() => setFilter(value)}
            />
            <span className={styles.pillDot} aria-hidden="true" />
            {label}
            {value === 'archived' && archivedUnread > 0 && (
              <>
                {' '}
                <span className={styles.pillHint}>{unreadHint(archivedUnread)}</span>
              </>
            )}
          </label>
        ))}
      </fieldset>

      {creating && <NewConversation onClose={() => setCreating(false)} filters={{ role, search }} />}

      <div className={styles.host}>
        <div className={styles.layout} data-view={userId ? 'thread' : 'list'}>
          <section className={styles.listPane} aria-label="Conversations">
            <ConversationList activeUserId={userId} filters={{ status: filter, role, search, formation }} />
          </section>

          <section className={styles.threadPane} aria-label="Fil de discussion">
            {userId ? (
              <ThreadPane key={userId} userId={userId} />
            ) : (
              <p className={styles.placeholder}>Sélectionnez une conversation pour afficher les messages.</p>
            )}
          </section>
        </div>
      </div>
    </PageShell>
  )
}

export default MessagesPage
