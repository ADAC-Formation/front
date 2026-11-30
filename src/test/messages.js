import { http, HttpResponse, delay } from 'msw'
import { server } from './msw/server'
import { API_URL, USERS } from './session'
import { FORMATEURS, STAGIAIRES } from './accounts'

// Messagerie fictive (formes de MessageResponse et ConversationResponse, tech.md § 7).
// L'utilisateur connecté des tests de messagerie est le plus souvent USERS.STAGIAIRE (id 3).
const [anne] = FORMATEURS // id 10
const [lea] = STAGIAIRES // id 20

export function makeMessage({
  id,
  sender,
  recipients,
  content = 'Bonjour',
  readAt = null,
  createdAt = '2026-11-02T09:00:00',
  isGroup = false,
}) {
  return { id, content, sender, recipients, isGroup, readAt, createdAt }
}

// Fil entre le stagiaire (id 3) et Anne (id 10) : deux messages reçus non lus, un envoyé.
export const THREAD = [
  makeMessage({ id: 1, sender: USERS.STAGIAIRE, recipients: [anne], content: 'Bonjour, une question.', readAt: '2026-11-02T09:30:00', createdAt: '2026-11-02T09:00:00' }),
  makeMessage({ id: 2, sender: anne, recipients: [USERS.STAGIAIRE], content: 'Oui, je vous écoute.', createdAt: '2026-11-02T10:00:00' }),
  makeMessage({ id: 3, sender: anne, recipients: [USERS.STAGIAIRE], content: 'Rendez-vous lundi ?', createdAt: '2026-11-02T10:05:00' }),
]

export const CONVERSATIONS = [
  { conversationId: anne.id, participant: anne, lastMessage: THREAD[2], unreadCount: 2 },
  {
    conversationId: USERS.SUPER_ADMIN.id,
    participant: USERS.SUPER_ADMIN,
    lastMessage: makeMessage({ id: 9, sender: USERS.STAGIAIRE, recipients: [USERS.SUPER_ADMIN], content: 'Merci !', readAt: '2026-11-01T12:00:00', createdAt: '2026-11-01T11:00:00' }),
    unreadCount: 0,
  },
]

export { anne as FORMATEUR_ANNE, lea as STAGIAIRE_LEA }

const apiError = (status, message) => HttpResponse.json({ status, message, details: [] }, { status })

// GET /messages. `calls.count` compte les requêtes reçues.
export function mockConversations(conversations = CONVERSATIONS, { errorStatus } = {}) {
  const calls = { count: 0 }
  server.use(
    http.get(`${API_URL}/messages`, () => {
      calls.count += 1
      return errorStatus ? apiError(errorStatus, 'Erreur serveur') : HttpResponse.json(conversations)
    }),
  )
  return calls
}

// GET /messages/{userId} : le fil, ou l'erreur demandée.
export function mockThread(userId, messages = THREAD, { errorStatus } = {}) {
  const calls = { count: 0 }
  server.use(
    http.get(`${API_URL}/messages/${userId}`, () => {
      calls.count += 1
      return errorStatus ? apiError(errorStatus, 'Erreur serveur') : HttpResponse.json(messages)
    }),
  )
  return calls
}

// POST /messages/send : 201 avec le message créé ; mémorise les corps reçus (`calls.bodies`).
// `delayMs` laisse le temps de cliquer deux fois.
export function mockSendMessage({ errorStatus, errorMessage = 'Refusé', delayMs = 0, sender = USERS.STAGIAIRE } = {}) {
  const calls = { count: 0, bodies: [] }
  server.use(
    http.post(`${API_URL}/messages/send`, async ({ request }) => {
      calls.count += 1
      const body = await request.json()
      calls.bodies.push(body)
      if (delayMs) await delay(delayMs)
      if (errorStatus) return apiError(errorStatus, errorMessage)
      const message = makeMessage({
        id: 1000 + calls.count,
        sender,
        recipients: [{ ...anne, id: body.recipientIds[0] }],
        content: body.content,
        createdAt: '2026-11-03T08:00:00',
      })
      return HttpResponse.json(message, { status: 201 })
    }),
  )
  return calls
}

// GET /messages/recipients (Q14) : les utilisateurs que le BACK laisse l'appelant contacter, plus large que la règle H1
// du front (formateur : tous les formateurs et stagiaires actifs ; stagiaire : tous les formateurs actifs). Le front
// n'en garde que la chargée de formation (H19). `calls.count` compte les requêtes.
export function mockRecipients(users = [USERS.SUPER_ADMIN], { errorStatus } = {}) {
  const calls = { count: 0 }
  server.use(
    http.get(`${API_URL}/messages/recipients`, () => {
      calls.count += 1
      return errorStatus ? apiError(errorStatus, 'Erreur serveur') : HttpResponse.json(users)
    }),
  )
  return calls
}

// GET /messages/group/preview : les destinataires donnés, ou l'erreur demandée. Mémorise les adresses reçues
// (`calls.searches`, une `URLSearchParams` par appel) pour vérifier la sérialisation de `userIds`.
export function mockGroupPreview(recipients = [lea], { errorStatus, errorMessage = 'Erreur serveur', delayMs = 0 } = {}) {
  const calls = { count: 0, searches: [] }
  server.use(
    http.get(`${API_URL}/messages/group/preview`, async ({ request }) => {
      calls.count += 1
      calls.searches.push(new URL(request.url).searchParams)
      if (delayMs) await delay(delayMs)
      return errorStatus ? apiError(errorStatus, errorMessage) : HttpResponse.json(recipients)
    }),
  )
  return calls
}

// POST /messages/send (branche groupée) : 201 avec un message `isGroup` dont `recipients` est la liste donnée ;
// mémorise les corps reçus. `delayMs` laisse le temps de cliquer deux fois.
export function mockSendGroupMessage(recipients = [lea], { errorStatus, errorMessage = 'Refusé', delayMs = 0, sender = USERS.SUPER_ADMIN } = {}) {
  const calls = { count: 0, bodies: [] }
  server.use(
    http.post(`${API_URL}/messages/send`, async ({ request }) => {
      calls.count += 1
      const body = await request.json()
      calls.bodies.push(body)
      if (delayMs) await delay(delayMs)
      if (errorStatus) return apiError(errorStatus, errorMessage)
      const message = makeMessage({
        id: 2000 + calls.count,
        sender,
        recipients,
        content: body.content,
        createdAt: '2026-11-19T08:00:00',
        isGroup: true,
      })
      return HttpResponse.json(message, { status: 201 })
    }),
  )
  return calls
}

// PATCH /messages/conversations/{conversationId}/read : 204, un seul appel pour tout le fil (Q15, mergé dans le
// back). `calls.conversationIds` garde les fils marqués. `errorStatus` : répond cette erreur ; avec `failOnce: true`,
// seulement au premier appel (pour vérifier le nouvel essai au rechargement).
export function mockMarkRead({ errorStatus, failOnce = false } = {}) {
  const calls = { count: 0, conversationIds: [] }
  server.use(
    http.patch(`${API_URL}/messages/conversations/:conversationId/read`, ({ params }) => {
      calls.count += 1
      calls.conversationIds.push(Number(params.conversationId))
      const shouldFail = errorStatus && !(failOnce && calls.count > 1)
      return shouldFail ? apiError(errorStatus, 'Erreur serveur') : new HttpResponse(null, { status: 204 })
    }),
  )
  return calls
}

// PATCH /messages/conversations/{conversationId}/archive et /unarchive (NOTES-20) : 204. `calls.actions` garde
// `{ action, conversationId }` dans l'ordre. Passer à `conversations` le même tableau que `mockConversations` : le
// drapeau `archived` y est basculé, et la liste rechargée le reflète. `errorStatus` : répond cette erreur.
export function mockConversationArchive(conversations = [], { errorStatus } = {}) {
  const calls = { count: 0, actions: [] }
  const handle = (action) => ({ params }) => {
    calls.count += 1
    const conversationId = Number(params.conversationId)
    calls.actions.push({ action, conversationId })
    if (errorStatus) return apiError(errorStatus, 'Erreur serveur')
    const conversation = conversations.find((c) => c.conversationId === conversationId)
    if (conversation) conversation.archived = action === 'archive'
    return new HttpResponse(null, { status: 204 })
  }
  server.use(
    http.patch(`${API_URL}/messages/conversations/:conversationId/archive`, handle('archive')),
    http.patch(`${API_URL}/messages/conversations/:conversationId/unarchive`, handle('unarchive')),
  )
  return calls
}
