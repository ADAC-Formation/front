// Filtres de la liste des conversations, calculés côté navigateur (le back n'en propose aucun).
//   status : « all » (défaut), « unread » ou « archived ». Les deux premiers écartent les conversations que
//            l'utilisateur a archivées (`archived` du back, propre à chacun, NOTES-20) ; « archived » ne garde
//            qu'elles. Une conversation sans `archived` n'est pas archivée ;
//   role   : « all » (défaut) ou un rôle du back, appliqué à l'interlocuteur ;
//   search : texte cherché dans « prénom nom » de l'interlocuteur, sans casse ni accents ;
//   formation : « all » (défaut) ou l'identifiant d'une formation de l'interlocuteur (`formations` du back,
//               déjà limitées à celles que l'appelant peut voir, NOTES-06).

import { normalize } from '../../utils/searchText'
import { totalUnread } from './unread'

export { normalize }

const matchesSearch = ({ participant }, term) =>
  term === '' || normalize(`${participant.prenom} ${participant.nom}`).includes(term)

const isArchived = ({ archived }) => archived === true

const matchesStatus = (conversation, status) => {
  if (status === 'archived') return isArchived(conversation)
  return !isArchived(conversation) && (status !== 'unread' || conversation.unreadCount > 0)
}

const matchesFormation = ({ formations = [] }, formation) =>
  formation === 'all' || formations.some(({ id }) => String(id) === String(formation))

export function filterConversations(
  conversations = [],
  { status = 'all', role = 'all', search = '', formation = 'all' } = {},
) {
  const term = normalize(search)
  return conversations.filter(
    (conversation) =>
      matchesStatus(conversation, status) &&
      (role === 'all' || conversation.participant.role === role) &&
      matchesSearch(conversation, term) &&
      matchesFormation(conversation, formation),
  )
}

// Messages non lus cachés dans les conversations archivées : la pastille « Archivées » les annonce, puisque
// « Non lues » ne les montre pas et que le compteur de la tuile « Messages » les compte toujours (H25).
export function archivedUnreadCount(conversations = []) {
  return totalUnread((conversations ?? []).filter(isArchived))
}

const byTitle = (a, b) => a.intitule.localeCompare(b.intitule, 'fr')

// Choix du filtre « Formation » : les formations d'au moins une conversation, chacune une fois, triées par
// intitulé ; `current` (en cours et à venir) puis `archived`.
export function formationOptions(conversations = []) {
  const byId = new Map()
  for (const { formations = [] } of conversations ?? []) {
    for (const formation of formations) byId.set(formation.id, formation)
  }
  const options = [...byId.values()].sort(byTitle)
  const toOption = ({ id, intitule }) => ({ id, intitule })
  return {
    current: options.filter(({ status }) => status !== 'ARCHIVED').map(toOption),
    archived: options.filter(({ status }) => status === 'ARCHIVED').map(toOption),
  }
}

// Même rôle et même recherche pour « Nouvelle conversation » : la liste des destinataires proposés (comptes
// « prénom nom », pas des conversations) suit les contrôles de la page.
export function filterRecipients(recipients = [], { role = 'all', search = '' } = {}) {
  const term = normalize(search)
  return recipients.filter(
    (recipient) =>
      (role === 'all' || recipient.role === role) &&
      (term === '' || normalize(`${recipient.prenom} ${recipient.nom}`).includes(term)),
  )
}

export function hasActiveFilters({ status = 'all', role = 'all', search = '', formation = 'all' } = {}) {
  return status !== 'all' || role !== 'all' || normalize(search) !== '' || formation !== 'all'
}
