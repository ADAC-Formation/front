import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route, Routes, useLocation } from 'react-router'
import { axe } from 'jest-axe'
import { cssSheets, stripComments } from '../../../test/css-sheets'
import { renderWithProviders } from '../../../test/render'
import { server } from '../../../test/msw/server'
import { API_URL, mockSession } from '../../../test/session'
import { FORMATIONS, mockFormationList } from '../../../test/formations'
import { FORMATEURS, STAGIAIRES, mockAccountList } from '../../../test/accounts'
import {
  CONVERSATIONS,
  FORMATEUR_ANNE,
  STAGIAIRE_LEA,
  makeMessage,
  mockConversationArchive,
  mockConversations,
  mockMarkRead,
  mockSendMessage,
  mockThread,
} from '../../../test/messages'
import MessagesPage from './MessagesPage'

function renderPage(route) {
  return renderWithProviders(
    <Routes>
      <Route path="/messages" element={<MessagesPage />} />
      <Route path="/messages/:userId" element={<MessagesPage />} />
    </Routes>,
    { route },
  )
}

const threadPane = () => within(screen.getByRole('region', { name: 'Fil de discussion' }))

// Le stagiaire connecté est inscrit à une formation d'Anne (id 10) : il peut lui écrire.
const withAnneAsFormateur = () =>
  mockFormationList([{ ...FORMATIONS[0], formateur: FORMATEUR_ANNE }])

describe('MessagesPage — liste', () => {
  beforeEach(() => {
    mockSession('STAGIAIRE')
    mockConversations()
    withAnneAsFormateur()
  })

  it('affiche le titre « Messages », la liste des conversations et « Nouvelle conversation »', async () => {
    renderPage('/messages')
    expect(screen.getByRole('heading', { level: 1, name: 'Messages' })).toBeInTheDocument()
    expect(await screen.findByText('Anne Martin')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nouvelle conversation' })).toBeInTheDocument()
  })

  it('invite à choisir une conversation dans le volet du fil', async () => {
    renderPage('/messages')
    expect(await screen.findByText('Sélectionnez une conversation pour afficher les messages.')).toBeInTheDocument()
  })

  it('propose « Nouvelle conversation » dans l\'état vide', async () => {
    mockConversations([])
    renderPage('/messages')
    expect(await screen.findByText('Aucune conversation pour le moment')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Nouvelle conversation' }).length).toBeGreaterThan(0)
  })

  it('n\'a aucune violation d\'accessibilité', async () => {
    const { container } = renderPage('/messages')
    await screen.findByText('Anne Martin')
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('MessagesPage — message groupé', () => {
  beforeEach(() => {
    mockConversations()
    mockFormationList([])
  })

  it.each(['SUPER_ADMIN', 'ADMIN'])('propose « Message groupé » vers /messages/groupe au rôle %s', async (role) => {
    mockSession(role)
    renderPage('/messages')
    const link = await screen.findByRole('link', { name: 'Message groupé' })
    expect(link).toHaveAttribute('href', '/messages/groupe')
  })

  it('ne le propose pas au stagiaire', async () => {
    mockSession('STAGIAIRE')
    renderPage('/messages')
    await screen.findByText('Anne Martin')
    expect(screen.queryByRole('link', { name: 'Message groupé' })).not.toBeInTheDocument()
  })

  it('garde « Nouvelle conversation » à côté', async () => {
    mockSession('SUPER_ADMIN')
    renderPage('/messages')
    expect(await screen.findByRole('link', { name: 'Message groupé' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nouvelle conversation' })).toBeInTheDocument()
  })

  it.each([
    [3, 'Message envoyé à 3 destinataires'],
    [1, 'Message envoyé à 1 destinataire'],
  ])('après un envoi à %i personne(s), annonce « %s »', async (groupSent, message) => {
    mockSession('SUPER_ADMIN')
    renderPage({ pathname: '/messages', state: { groupSent } })
    expect(await screen.findByText(message)).toBeInTheDocument()
  })

  it("efface l'état de navigation après lecture : un rechargement ou un retour arrière ne réaffiche pas la confirmation", async () => {
    mockSession('SUPER_ADMIN')
    function Probe() {
      const { state } = useLocation()
      return <p>état : {state ? JSON.stringify(state) : 'vide'}</p>
    }
    renderWithProviders(
      <Routes>
        <Route path="/messages" element={<><MessagesPage /><Probe /></>} />
      </Routes>,
      { route: { pathname: '/messages', state: { groupSent: 3 } } },
    )
    expect(await screen.findByText('Message envoyé à 3 destinataires')).toBeInTheDocument()
    expect(await screen.findByText('état : vide')).toBeInTheDocument()
    // La confirmation reste affichée pendant cette visite.
    expect(screen.getByText('Message envoyé à 3 destinataires')).toBeInTheDocument()
  })

  it('sans envoi récent, aucune confirmation n\'est affichée', async () => {
    mockSession('SUPER_ADMIN')
    renderPage('/messages')
    await screen.findByRole('link', { name: 'Message groupé' })
    expect(screen.queryByText(/Message envoyé à/)).not.toBeInTheDocument()
  })

  it('n\'a aucune violation d\'accessibilité avec la confirmation affichée', async () => {
    mockSession('SUPER_ADMIN')
    const { container } = renderPage({ pathname: '/messages', state: { groupSent: 3 } })
    await screen.findByText('Message envoyé à 3 destinataires')
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('MessagesPage — gabarit des autres pages', () => {
  beforeEach(() => {
    mockSession('STAGIAIRE')
    mockConversations()
    withAnneAsFormateur()
  })

  it('propose « Retour » vers le tableau de bord, comme les autres pages', async () => {
    renderPage('/messages')
    expect(screen.getByRole('link', { name: 'Retour' })).toHaveAttribute('href', '/')
    await screen.findByText('Anne Martin')
  })

  it('place « Nouvelle conversation » dans l\'en-tête, à côté du titre', async () => {
    renderPage('/messages')
    const header = screen.getByRole('heading', { level: 1, name: 'Messages' }).parentElement
    expect(within(header).getByRole('button', { name: 'Nouvelle conversation' })).toBeInTheDocument()
    await screen.findByText('Anne Martin')
  })

  it('le bouton ouvre puis ferme le panneau des destinataires', async () => {
    renderPage('/messages')
    const toggle = screen.getByRole('button', { name: 'Nouvelle conversation' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const panel = await screen.findByRole('region', { name: 'Nouvelle conversation' })
    await userEvent.click(within(panel).getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('region', { name: 'Nouvelle conversation' })).not.toBeInTheDocument()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await screen.findByText('Anne Martin')
  })

  it('propose les filtres « Toutes » et « Non lues » sous le titre', async () => {
    renderPage('/messages')
    const filters = screen.getByRole('group', { name: 'Conversations affichées' })
    expect(within(filters).getByRole('radio', { name: 'Toutes' })).toBeChecked()
    expect(within(filters).getByRole('radio', { name: 'Non lues' })).not.toBeChecked()
    await screen.findByText('Anne Martin')
  })

  it('« Non lues » ne garde que les conversations avec des messages non lus', async () => {
    renderPage('/messages')
    await screen.findByText('Chargée Dev')
    await userEvent.click(screen.getByRole('radio', { name: 'Non lues' }))
    expect(screen.queryByText('Chargée Dev')).not.toBeInTheDocument()
    expect(screen.getByText('Anne Martin')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Toutes' }))
    expect(await screen.findByText('Chargée Dev')).toBeInTheDocument()
  })

  it('propose une recherche par nom et un filtre par rôle, comme les pages de comptes', async () => {
    renderPage('/messages')
    expect(screen.getByRole('searchbox', { name: 'Rechercher une personne' })).toBeInTheDocument()
    const role = screen.getByRole('combobox', { name: /^Rôle/ })
    expect(within(role).getAllByRole('option').map((o) => o.textContent)).toEqual([
      'Tous les rôles',
      'Chargée de formation',
      'Formateur',
      'Stagiaire',
    ])
    await screen.findByText('Anne Martin')
  })

  it('la recherche filtre la liste au fil de la saisie', async () => {
    renderPage('/messages')
    await screen.findByText('Chargée Dev')
    await userEvent.type(screen.getByRole('searchbox', { name: 'Rechercher une personne' }), 'anne')
    expect(screen.queryByText('Chargée Dev')).not.toBeInTheDocument()
    expect(screen.getByText('Anne Martin')).toBeInTheDocument()
    expect(screen.getByText('1 conversation')).toBeInTheDocument()
  })

  it('le filtre par rôle ne garde que ce rôle', async () => {
    renderPage('/messages')
    await screen.findByText('Chargée Dev')
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /^Rôle/ }), 'ADMIN')
    expect(screen.queryByText('Chargée Dev')).not.toBeInTheDocument()
    expect(screen.getByText('Anne Martin')).toBeInTheDocument()
  })

  it('combine recherche, rôle et « Non lues »', async () => {
    renderPage('/messages')
    await screen.findByText('Chargée Dev')
    await userEvent.click(screen.getByRole('radio', { name: 'Non lues' }))
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /^Rôle/ }), 'SUPER_ADMIN')
    expect(await screen.findByText(/Aucune conversation non lue|Aucune conversation trouvée/)).toBeInTheDocument()
    expect(screen.queryByText('Anne Martin')).not.toBeInTheDocument()
  })

  it('n\'a aucune violation d\'accessibilité avec la barre d\'outils', async () => {
    const { container } = renderPage('/messages')
    await screen.findByText('Anne Martin')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('la liste des conversations est dans une carte arrondie (comme les autres pages)', () => {
    const css = stripComments(cssSheets['src/features/messagerie/pages/MessagesPage.module.css'])
    expect(css).toMatch(/\.listPane[^{]*\{[^}]*border:\s*1px solid var\(--border\)/)
    expect(css).toMatch(/\.listPane[^{]*\{[^}]*border-radius:\s*30px/)
  })

  it('le bouton d\'action reprend le style des pages de comptes (--color-action, en haut à droite)', () => {
    const css = stripComments(cssSheets['src/features/messagerie/pages/MessagesPage.module.css'])
    expect(css).toMatch(/\.createButton\s*\{[^}]*background-color:\s*var\(--color-action\)/)
    expect(css).toMatch(/\.header\s*\{[^}]*justify-content:\s*space-between/)
  })
})

describe('MessagesPage — fil', () => {
  beforeEach(() => {
    mockSession('STAGIAIRE')
    mockConversations()
    mockMarkRead()
  })

  it('affiche le nom de l\'interlocuteur, ses messages et la saisie quand on peut lui écrire', async () => {
    withAnneAsFormateur()
    mockThread(10)
    renderPage('/messages/10')
    expect(await screen.findByRole('heading', { level: 2, name: 'Anne Martin' })).toBeInTheDocument()
    expect(await threadPane().findByText('Rendez-vous lundi ?')).toBeInTheDocument()
    expect(await screen.findByLabelText('Message')).toBeInTheDocument()
  })

  it('un message envoyé arrive dans le fil et la saisie est vidée', async () => {
    withAnneAsFormateur()
    const calls = mockSendMessage()
    mockThread(10)
    renderPage('/messages/10')
    await userEvent.type(await screen.findByLabelText('Message'), 'Merci')
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }))
    expect(await screen.findByText('Message envoyé')).toBeInTheDocument()
    expect(calls.bodies).toEqual([{ recipientIds: [10], content: 'Merci' }])
  })

  it('fil existant avec une personne hors destinataires : lecture seule avec avis', async () => {
    mockFormationList([]) // plus aucun formateur : Anne n'est plus autorisée
    mockThread(10)
    renderPage('/messages/10')
    expect(await threadPane().findByText('Rendez-vous lundi ?')).toBeInTheDocument()
    expect(await screen.findByText('Vous ne pouvez pas écrire à cette personne')).toBeInTheDocument()
    expect(screen.queryByLabelText('Message')).not.toBeInTheDocument()
  })

  it('aucun fil et hors destinataires : « Conversation introuvable » avec Retour', async () => {
    mockFormationList([])
    mockThread(999, [])
    renderPage('/messages/999')
    expect(await screen.findByText('Conversation introuvable')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Retour aux conversations' })).toHaveAttribute('href', '/messages')
    expect(screen.queryByLabelText('Message')).not.toBeInTheDocument()
  })

  it('un fil absent du back (404) hors destinataires est aussi introuvable', async () => {
    mockFormationList([])
    mockThread(999, [], { errorStatus: 404 })
    renderPage('/messages/999')
    expect(await screen.findByText('Conversation introuvable')).toBeInTheDocument()
  })

  it('aucun fil mais destinataire autorisé : fil vide et saisie pour écrire le premier message', async () => {
    withAnneAsFormateur()
    mockThread(10, [])
    renderPage('/messages/10')
    expect(await screen.findByText(/Aucun message pour le moment/)).toBeInTheDocument()
    expect(await screen.findByLabelText('Message')).toBeInTheDocument()
  })

  it('annonce la vérification des droits tant que les destinataires chargent', async () => {
    withAnneAsFormateur()
    mockThread(10)
    renderPage('/messages/10')
    expect(await screen.findByText('Vérification des droits d\'écriture…')).toBeInTheDocument()
  })

  it('propose « Retour aux conversations » vers la liste', async () => {
    withAnneAsFormateur()
    mockThread(10)
    renderPage('/messages/10')
    expect(await screen.findByRole('link', { name: 'Retour aux conversations' })).toHaveAttribute('href', '/messages')
  })

  it('n\'a aucune violation d\'accessibilité', async () => {
    withAnneAsFormateur()
    mockThread(10)
    const { container } = renderPage('/messages/10')
    await screen.findByLabelText('Message')
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('MessagesPage — nouvelle conversation', () => {
  it('stagiaire : propose les formateurs de ses formations, puis ouvre le fil choisi', async () => {
    mockSession('STAGIAIRE')
    mockConversations([])
    withAnneAsFormateur()
    mockThread(10)
    mockMarkRead()
    renderPage('/messages')
    await userEvent.click(await screen.findByRole('button', { name: 'Nouvelle conversation' }))
    const picker = await screen.findByRole('region', { name: 'Nouvelle conversation' })
    const link = await within(picker).findByRole('link', { name: /Anne Martin/ })
    expect(link).toHaveAttribute('href', '/messages/10')
    await userEvent.click(link)
    expect(await screen.findByRole('heading', { level: 2, name: 'Anne Martin' })).toBeInTheDocument()
  })

  it('chargée de formation : propose les formateurs et stagiaires actifs, avec leur rôle', async () => {
    mockSession('SUPER_ADMIN')
    mockConversations([])
    mockAccountList('formateurs', FORMATEURS)
    mockAccountList('stagiaires', STAGIAIRES)
    renderPage('/messages')
    await userEvent.click(await screen.findByRole('button', { name: 'Nouvelle conversation' }))
    const picker = await screen.findByRole('region', { name: 'Nouvelle conversation' })
    const links = await within(picker).findAllByRole('link')
    expect(links.map((a) => a.textContent)).toEqual(['Anne Martin — Formateur', 'Léa Petit — Stagiaire'])
  })

  it('chargée de formation : le filtre par rôle de la page vaut aussi pour les destinataires proposés', async () => {
    mockSession('SUPER_ADMIN')
    mockConversations([])
    mockAccountList('formateurs', FORMATEURS)
    mockAccountList('stagiaires', STAGIAIRES)
    renderPage('/messages')
    await userEvent.selectOptions(await screen.findByRole('combobox', { name: /^Rôle/ }), 'STAGIAIRE')
    await userEvent.click(screen.getByRole('button', { name: 'Nouvelle conversation' }))
    const picker = await screen.findByRole('region', { name: 'Nouvelle conversation' })
    const links = await within(picker).findAllByRole('link')
    expect(links.map((a) => a.textContent)).toEqual(['Léa Petit — Stagiaire'])
  })

  it('chargée de formation : la recherche de la page vaut aussi pour les destinataires proposés', async () => {
    mockSession('SUPER_ADMIN')
    mockConversations([])
    mockAccountList('formateurs', FORMATEURS)
    mockAccountList('stagiaires', STAGIAIRES)
    renderPage('/messages')
    await userEvent.type(await screen.findByRole('searchbox', { name: 'Rechercher une personne' }), 'lea')
    await userEvent.click(screen.getByRole('button', { name: 'Nouvelle conversation' }))
    const picker = await screen.findByRole('region', { name: 'Nouvelle conversation' })
    const links = await within(picker).findAllByRole('link')
    expect(links.map((a) => a.textContent)).toEqual(['Léa Petit — Stagiaire'])
  })

  it('chargée de formation : si le filtre écarte tout le monde, le panneau le dit sans prétendre que personne n existe', async () => {
    mockSession('SUPER_ADMIN')
    mockConversations([])
    mockAccountList('formateurs', FORMATEURS)
    mockAccountList('stagiaires', STAGIAIRES)
    renderPage('/messages')
    await userEvent.type(await screen.findByRole('searchbox', { name: 'Rechercher une personne' }), 'zzz')
    await userEvent.click(screen.getByRole('button', { name: 'Nouvelle conversation' }))
    const picker = await screen.findByRole('region', { name: 'Nouvelle conversation' })
    expect(await within(picker).findByText('Aucun destinataire ne correspond à la recherche ou au rôle choisi.')).toBeInTheDocument()
    expect(within(picker).queryByText('Aucun destinataire disponible pour le moment.')).not.toBeInTheDocument()
  })

  it('formateur sans aucun destinataire connu : message explicite', async () => {
    mockSession('ADMIN')
    mockConversations([])
    mockAccountList('stagiaires', [])
    renderPage('/messages')
    await userEvent.click(await screen.findByRole('button', { name: 'Nouvelle conversation' }))
    expect(await screen.findByText('Aucun destinataire disponible pour le moment.')).toBeInTheDocument()
  })

  it('ne charge aucun destinataire avant d\'ouvrir « Nouvelle conversation »', async () => {
    mockSession('SUPER_ADMIN')
    mockConversations(CONVERSATIONS)
    const formateurs = mockAccountList('formateurs', FORMATEURS)
    const stagiaires = mockAccountList('stagiaires', STAGIAIRES)
    renderPage('/messages')
    await screen.findByText('Anne Martin')
    await new Promise((resolve) => setTimeout(resolve, 80))
    expect(formateurs.count + stagiaires.count).toBe(0)
  })

  it('signale une erreur de chargement des destinataires avec « Réessayer »', async () => {
    mockSession('STAGIAIRE')
    mockConversations([])
    mockFormationList([])
    server.use(http.get(`${API_URL}/formations`, () => HttpResponse.json({ status: 500, message: 'x', details: [] }, { status: 500 })))
    renderPage('/messages')
    await userEvent.click(await screen.findByRole('button', { name: 'Nouvelle conversation' }))
    expect(await screen.findByText('Impossible de charger les destinataires.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })
})

// NOTES-06 : filtre « Formation » de la liste, pour la chargée de formation et le formateur.
describe('MessagesPage — filtre par formation', () => {
  const formation = (id, intitule, status = 'ACTIVE') => ({ id, intitule, status, dateDebut: '2027-02-02', dateFin: '2027-02-04' })
  const SECOURS = formation(7, 'Premiers secours')
  const ACCUEIL = formation(8, 'Accueil du public')
  const ANCIENNE = formation(9, 'Bureautique', 'ARCHIVED')
  const conversationWith = (participant, formations) => ({
    conversationId: participant.id,
    participant,
    lastMessage: makeMessage({ id: participant.id, sender: participant, recipients: [], content: 'Bonjour' }),
    unreadCount: 0,
    formations,
  })
  const CONVERSATIONS_WITH_FORMATIONS = [
    conversationWith(FORMATEUR_ANNE, [SECOURS, ANCIENNE]),
    conversationWith(STAGIAIRE_LEA, [ACCUEIL]),
  ]
  const formationSelect = () => screen.findByRole('combobox', { name: /^Formation/ })

  it('propose à la chargée de formation les formations des conversations, archivées à part', async () => {
    mockSession('SUPER_ADMIN')
    mockConversations(CONVERSATIONS_WITH_FORMATIONS)
    renderPage('/messages')
    const select = await formationSelect()
    expect(within(select).getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Toutes les formations',
      'Accueil du public',
      'Premiers secours',
      'Bureautique',
    ])
    expect(within(select).getByRole('group', { name: 'Archivées' })).toBeInTheDocument()
  })

  it('ne garde que les conversations de la formation choisie', async () => {
    mockSession('SUPER_ADMIN')
    mockConversations(CONVERSATIONS_WITH_FORMATIONS)
    renderPage('/messages')
    await userEvent.selectOptions(await formationSelect(), '7')
    expect(screen.getByText('Anne Martin')).toBeInTheDocument()
    expect(screen.queryByText('Léa Petit')).not.toBeInTheDocument()
    expect(screen.getByText('1 conversation')).toBeInTheDocument()
    await userEvent.selectOptions(await formationSelect(), 'all')
    expect(screen.getByText('Léa Petit')).toBeInTheDocument()
  })

  it('est aussi proposé au formateur', async () => {
    mockSession('ADMIN')
    mockConversations([conversationWith(STAGIAIRE_LEA, [ACCUEIL])])
    renderPage('/messages')
    expect(await formationSelect()).toBeInTheDocument()
  })

  it('n’est pas proposé au stagiaire', async () => {
    mockSession('STAGIAIRE')
    mockConversations([conversationWith(FORMATEUR_ANNE, [SECOURS])])
    renderPage('/messages')
    await screen.findByText('Anne Martin')
    expect(screen.queryByRole('combobox', { name: /^Formation/ })).not.toBeInTheDocument()
  })

  it('n’apparaît pas quand aucune conversation n’a de formation', async () => {
    mockSession('SUPER_ADMIN')
    mockConversations()
    renderPage('/messages')
    await screen.findByText('Anne Martin')
    expect(screen.queryByRole('combobox', { name: /^Formation/ })).not.toBeInTheDocument()
  })

  it('n’a aucune violation d’accessibilité avec le filtre', async () => {
    mockSession('SUPER_ADMIN')
    mockConversations(CONVERSATIONS_WITH_FORMATIONS)
    const { container } = renderPage('/messages')
    await formationSelect()
    expect(await axe(container)).toHaveNoViolations()
  })
})

// NOTES-20 : archiver une conversation (propre à chacun, H25).
describe('MessagesPage — conversations archivées', () => {
  // Copies : le mock d'archivage bascule `archived` en place.
  const conversationsWith = (archivedIds = []) =>
    CONVERSATIONS.map((c) => ({ ...c, archived: archivedIds.includes(c.conversationId) }))

  beforeEach(() => {
    mockSession('STAGIAIRE')
    withAnneAsFormateur()
  })

  it('propose une troisième pastille « Archivées »', async () => {
    mockConversations(conversationsWith())
    renderPage('/messages')
    const filters = screen.getByRole('group', { name: 'Conversations affichées' })
    expect(within(filters).getAllByRole('radio').map((r) => r.closest('label').textContent)).toEqual([
      'Toutes',
      'Non lues',
      'Archivées',
    ])
    await screen.findByText('Anne Martin')
  })

  it('« Toutes » cache les archivées, « Archivées » ne montre qu’elles', async () => {
    mockConversations(conversationsWith([1]))
    renderPage('/messages')
    expect(await screen.findByText('Anne Martin')).toBeInTheDocument()
    expect(screen.queryByText('Chargée Dev')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: /^Archivées/ }))
    expect(await screen.findByText('Chargée Dev')).toBeInTheDocument()
    expect(screen.queryByText('Anne Martin')).not.toBeInTheDocument()
  })

  it('la pastille « Archivées » annonce les messages non lus qu’elle cache', async () => {
    mockConversations(conversationsWith([10]))
    renderPage('/messages')
    expect(await screen.findByRole('radio', { name: 'Archivées · 2 non lus' })).toBeInTheDocument()
  })

  it('sans archivée non lue, la pastille ne dit que « Archivées »', async () => {
    mockConversations(conversationsWith([1]))
    renderPage('/messages')
    await screen.findByText('Anne Martin')
    expect(screen.getByRole('radio', { name: 'Archivées' })).toBeInTheDocument()
  })

  it('aucune archivée : « Aucune conversation archivée »', async () => {
    mockConversations(conversationsWith())
    renderPage('/messages')
    await screen.findByText('Anne Martin')
    await userEvent.click(screen.getByRole('radio', { name: 'Archivées' }))
    expect(await screen.findByText('Aucune conversation archivée')).toBeInTheDocument()
  })

  it('toutes archivées : « Toutes » le dit au lieu de proposer un autre terme', async () => {
    mockConversations(conversationsWith([10, 1]))
    renderPage('/messages')
    expect(await screen.findByText('Toutes vos conversations sont archivées.')).toBeInTheDocument()
  })

  it('« Archiver » dans l’en-tête du fil archive la conversation et propose ensuite « Désarchiver »', async () => {
    const conversations = conversationsWith()
    mockConversations(conversations)
    mockThread(10)
    mockMarkRead()
    const calls = mockConversationArchive(conversations)
    renderPage('/messages/10')
    await screen.findByRole('heading', { level: 2, name: 'Anne Martin' })
    await userEvent.click(await threadPane().findByRole('button', { name: 'Archiver' }))
    expect(await threadPane().findByRole('button', { name: 'Désarchiver' })).toBeInTheDocument()
    expect(calls.actions).toEqual([{ action: 'archive', conversationId: 10 }])
    expect(threadPane().getByText('Conversation archivée').closest('[role="status"]')).not.toBeNull()
  })

  it('« Désarchiver » remet une conversation archivée dans la liste', async () => {
    const conversations = conversationsWith([10])
    mockConversations(conversations)
    mockThread(10)
    mockMarkRead()
    const calls = mockConversationArchive(conversations)
    renderPage('/messages/10')
    await userEvent.click(await threadPane().findByRole('button', { name: 'Désarchiver' }))
    expect(await threadPane().findByRole('button', { name: 'Archiver' })).toBeInTheDocument()
    expect(calls.actions).toEqual([{ action: 'unarchive', conversationId: 10 }])
    expect(await screen.findByRole('link', { name: /Anne Martin/ })).toBeInTheDocument()
  })

  it('signale l’échec de l’archivage sans changer le bouton', async () => {
    mockConversations(conversationsWith())
    mockThread(10)
    mockMarkRead()
    mockConversationArchive([], { errorStatus: 500 })
    renderPage('/messages/10')
    await userEvent.click(await threadPane().findByRole('button', { name: 'Archiver' }))
    expect(await threadPane().findByText("Impossible d'archiver la conversation.")).toBeInTheDocument()
    expect(threadPane().getByRole('button', { name: 'Archiver' })).toBeEnabled()
  })

  it('signale l’échec du désarchivage', async () => {
    mockConversations(conversationsWith([10]))
    mockThread(10)
    mockMarkRead()
    mockConversationArchive([], { errorStatus: 500 })
    renderPage('/messages/10')
    await userEvent.click(await threadPane().findByRole('button', { name: 'Désarchiver' }))
    expect(await threadPane().findByText('Impossible de désarchiver la conversation.')).toBeInTheDocument()
  })

  it('aucun bouton tant que la conversation n’existe pas encore (premier message à écrire)', async () => {
    mockConversations([])
    mockThread(10, [])
    renderPage('/messages/10')
    expect(await screen.findByLabelText('Message')).toBeInTheDocument()
    expect(threadPane().queryByRole('button', { name: /archiver/i })).not.toBeInTheDocument()
  })

  it('n’a aucune violation d’accessibilité avec la pastille et le bouton', async () => {
    mockConversations(conversationsWith([10]))
    mockThread(10)
    mockMarkRead()
    const { container } = renderPage('/messages/10')
    await threadPane().findByRole('button', { name: 'Désarchiver' })
    await screen.findByLabelText('Message')
    expect(await axe(container)).toHaveNoViolations()
  })
})
