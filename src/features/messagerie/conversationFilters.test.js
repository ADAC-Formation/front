import { USERS } from '../../test/session'
import { FORMATEUR_ANNE, STAGIAIRE_LEA } from '../../test/messages'
import { archivedUnreadCount, filterConversations, formationOptions, hasActiveFilters } from './conversationFilters'

const conversation = (participant, unreadCount = 0) => ({
  conversationId: participant.id,
  participant,
  lastMessage: { id: participant.id, content: 'x', sender: participant, recipients: [], createdAt: '2026-11-02T10:00:00', readAt: null },
  unreadCount,
})

const anne = conversation(FORMATEUR_ANNE, 2) // Anne Martin, formateur
const lea = conversation(STAGIAIRE_LEA, 0) // Léa Petit, stagiaire
const chargee = conversation(USERS.SUPER_ADMIN, 1) // Chargée Dev
const all = [anne, lea, chargee]

const ids = (list) => list.map((c) => c.conversationId)

describe('filterConversations', () => {
  it('sans filtre, garde tout dans l\'ordre reçu', () => {
    expect(ids(filterConversations(all, {}))).toEqual([10, 20, 1])
    expect(ids(filterConversations(all, { status: 'all', role: 'all', search: '' }))).toEqual([10, 20, 1])
  })

  it('« unread » garde les conversations avec des non lus', () => {
    expect(ids(filterConversations(all, { status: 'unread' }))).toEqual([10, 1])
  })

  it('filtre par rôle de l\'interlocuteur', () => {
    expect(ids(filterConversations(all, { role: 'ADMIN' }))).toEqual([10])
    expect(ids(filterConversations(all, { role: 'STAGIAIRE' }))).toEqual([20])
    expect(ids(filterConversations(all, { role: 'SUPER_ADMIN' }))).toEqual([1])
  })

  it('cherche dans le prénom et dans le nom', () => {
    expect(ids(filterConversations(all, { search: 'anne' }))).toEqual([10])
    expect(ids(filterConversations(all, { search: 'petit' }))).toEqual([20])
  })

  it('ignore la casse, les accents et les espaces autour', () => {
    expect(ids(filterConversations(all, { search: '  LEA ' }))).toEqual([20])
    expect(ids(filterConversations(all, { search: 'chargee' }))).toEqual([1])
    expect(ids(filterConversations(all, { search: 'Chargée' }))).toEqual([1])
  })

  it('cherche aussi sur « prénom nom » ensemble', () => {
    expect(ids(filterConversations(all, { search: 'anne martin' }))).toEqual([10])
  })

  it('combine statut, rôle et recherche (ET)', () => {
    expect(ids(filterConversations(all, { status: 'unread', role: 'ADMIN', search: 'an' }))).toEqual([10])
    expect(ids(filterConversations(all, { status: 'unread', role: 'STAGIAIRE' }))).toEqual([])
  })

  it('ne cherche pas dans le contenu des messages', () => {
    expect(ids(filterConversations(all, { search: 'x' }))).toEqual([])
  })

  it('tolère une liste absente', () => {
    expect(filterConversations(undefined, { search: 'a' })).toEqual([])
  })
})

describe('hasActiveFilters', () => {
  it('vaut faux sans filtre ou avec les valeurs par défaut', () => {
    expect(hasActiveFilters({})).toBe(false)
    expect(hasActiveFilters({ status: 'all', role: 'all', search: '  ' })).toBe(false)
  })

  it('vaut vrai dès qu\'un filtre est posé', () => {
    expect(hasActiveFilters({ status: 'unread' })).toBe(true)
    expect(hasActiveFilters({ role: 'ADMIN' })).toBe(true)
    expect(hasActiveFilters({ search: 'a' })).toBe(true)
  })
})

// NOTES-06 : filtre « Formation », d'après les formations de l'interlocuteur renvoyées par le back.
const formation = (id, intitule, status = 'ACTIVE') => ({ id, intitule, status, dateDebut: '2027-02-02', dateFin: '2027-02-04' })
const SECOURS = formation(7, 'Premiers secours')
const ACCUEIL = formation(8, 'Accueil du public')
const ANCIENNE = formation(9, 'Bureautique', 'ARCHIVED')
const withFormations = [
  { ...anne, formations: [SECOURS, ANCIENNE] },
  { ...lea, formations: [SECOURS, ACCUEIL] },
  { ...chargee, formations: [] },
]

describe('filtre par formation', () => {
  it('ne garde que les interlocuteurs de la formation choisie, identifiant en texte ou en nombre', () => {
    expect(ids(filterConversations(withFormations, { formation: '7' }))).toEqual([10, 20])
    expect(ids(filterConversations(withFormations, { formation: 8 }))).toEqual([20])
    expect(ids(filterConversations(withFormations, { formation: 'all' }))).toEqual([10, 20, 1])
  })

  it('écarte une conversation sans formations connues', () => {
    expect(ids(filterConversations(all, { formation: '7' }))).toEqual([])
  })

  it('compte comme un filtre actif', () => {
    expect(hasActiveFilters({ formation: '7' })).toBe(true)
    expect(hasActiveFilters({ formation: 'all' })).toBe(false)
  })
})

describe('formationOptions', () => {
  it('propose chaque formation une fois, en cours et à venir d’abord, archivées à part, par intitulé', () => {
    expect(formationOptions(withFormations)).toEqual({
      current: [
        { id: 8, intitule: 'Accueil du public' },
        { id: 7, intitule: 'Premiers secours' },
      ],
      archived: [{ id: 9, intitule: 'Bureautique' }],
    })
  })

  it('ne propose rien sans formations (back plus ancien, ou aucune conversation)', () => {
    expect(formationOptions(all)).toEqual({ current: [], archived: [] })
    expect(formationOptions(undefined)).toEqual({ current: [], archived: [] })
  })
})

// NOTES-20 : conversations archivées par l'utilisateur (`archived` du back, propre à chacun).
describe('filterConversations — archivées', () => {
  const archivedLea = { ...lea, archived: true }
  const archivedChargee = { ...chargee, archived: true }
  const list = [anne, archivedLea, archivedChargee]

  it('« Toutes » et « Non lues » écartent les conversations archivées', () => {
    expect(ids(filterConversations(list, { status: 'all' }))).toEqual([10])
    expect(ids(filterConversations(list, { status: 'unread' }))).toEqual([10])
  })

  it('« archived » ne garde que les archivées, non lues ou pas', () => {
    expect(ids(filterConversations(list, { status: 'archived' }))).toEqual([20, 1])
  })

  it('« archived » se combine avec le rôle et la recherche', () => {
    expect(ids(filterConversations(list, { status: 'archived', role: 'STAGIAIRE' }))).toEqual([20])
    expect(ids(filterConversations(list, { status: 'archived', search: 'chargee' }))).toEqual([1])
  })

  it('une conversation sans champ `archived` (back sans NOTES-20) n’est pas archivée', () => {
    expect(ids(filterConversations(all, { status: 'archived' }))).toEqual([])
    expect(ids(filterConversations(all, { status: 'all' }))).toEqual([10, 20, 1])
  })

  it('« archived » est un filtre actif', () => {
    expect(hasActiveFilters({ status: 'archived' })).toBe(true)
  })
})

describe('archivedUnreadCount', () => {
  it('compte les messages non lus des seules conversations archivées', () => {
    expect(archivedUnreadCount([anne, { ...chargee, archived: true }, { ...lea, archived: true }])).toBe(1)
  })

  it('vaut zéro sans archivée non lue, ou sans liste', () => {
    expect(archivedUnreadCount([anne, { ...lea, archived: true }])).toBe(0)
    expect(archivedUnreadCount(undefined)).toBe(0)
  })
})
