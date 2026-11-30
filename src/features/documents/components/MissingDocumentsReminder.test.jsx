import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { mockDocumentApi } from '../../../test/documents'
import { mockFormationDocumentTypes } from '../../../test/documentTypes'
import { FORMATIONS, INSCRITS, mockInscriptions } from '../../../test/formations'
import { mockSendMessage } from '../../../test/messages'
import { server } from '../../../test/msw/server'
import { renderWithProviders } from '../../../test/render'
import { API_URL, mockSession } from '../../../test/session'
import InscritsDocumentsPanel from './InscritsDocumentsPanel'

// Relance des pièces manquantes depuis l'onglet « Documents stagiaires » (NOTES-23) : une boîte récapitule qui
// sera relancé et pour quelles pièces (tout est décochable), puis un message individuel part à chaque stagiaire.
const formation = FORMATIONS[0]
const [lea, omar] = INSCRITS.map(({ stagiaire }) => stagiaire)
const TYPES = [
  { id: 1, nom: 'Pièce d’identité' },
  { id: 2, nom: 'Diplôme' },
]
const document = (id, fileName, inscriptionId, uploader) => ({
  id,
  fileName,
  fileSize: 2048,
  mimeType: 'application/pdf',
  uploadedBy: { id: uploader.id, prenom: uploader.prenom, nom: uploader.nom },
  formationId: null,
  inscriptionId,
  createdAt: '2026-03-01T10:00:00',
})
// Léa n'a pas son diplôme, Omar n'a pas sa pièce d'identité.
const DOCS = [document(701, 'Pièce d’identité - recto.pdf', 1, lea), document(703, 'Diplôme - master.pdf', 2, omar)]
const COMPLETE = [
  ...DOCS,
  document(704, 'Diplôme - bac.pdf', 1, lea),
  document(705, 'Pièce d’identité - passeport.pdf', 2, omar),
]

function renderPanel({ documents = DOCS, canRemind = true, role = 'SUPER_ADMIN' } = {}) {
  mockSession(role)
  mockInscriptions(formation.id, INSCRITS)
  mockFormationDocumentTypes(TYPES)
  mockDocumentApi(documents)
  return renderWithProviders(<InscritsDocumentsPanel formation={formation} canRemind={canRemind} />)
}

const remindButton = () => screen.findByRole('button', { name: 'Relancer les documents manquants' })

async function openReminder() {
  await userEvent.click(await remindButton())
  return screen.findByRole('dialog', { name: 'Relancer les documents manquants' })
}

describe('MissingDocumentsReminder', () => {
  it('propose la relance quand une pièce manque', async () => {
    renderPanel()
    expect(await remindButton()).toBeInTheDocument()
  })

  it('ne propose rien quand tout le monde a tout envoyé', async () => {
    renderPanel({ documents: COMPLETE })
    await waitFor(() => expect(screen.getAllByText('2/2 documents reçus')).toHaveLength(2))
    expect(screen.queryByRole('button', { name: 'Relancer les documents manquants' })).not.toBeInTheDocument()
  })

  it('ne propose rien sans le droit de relancer (formation archivée)', async () => {
    renderPanel({ canRemind: false })
    await waitFor(() => expect(screen.getAllByText('1/2 documents reçus')).toHaveLength(2))
    expect(screen.queryByRole('button', { name: 'Relancer les documents manquants' })).not.toBeInTheDocument()
  })

  it('récapitule chaque stagiaire et ses pièces manquantes, tout coché, avec un texte modifiable', async () => {
    renderPanel()
    const dialog = await openReminder()
    expect(within(dialog).getByRole('textbox', { name: /Message/ }).value).toContain('« Premiers secours PSC1 »')
    const leaGroup = within(dialog).getByRole('group', { name: 'Léa Petit' })
    expect(within(leaGroup).getByRole('checkbox', { name: 'Léa Petit' })).toBeChecked()
    expect(within(leaGroup).getByRole('checkbox', { name: 'Diplôme' })).toBeChecked()
    expect(within(leaGroup).queryByRole('checkbox', { name: 'Pièce d’identité' })).not.toBeInTheDocument()
    const omarGroup = within(dialog).getByRole('group', { name: 'Omar Benali' })
    expect(within(omarGroup).getByRole('checkbox', { name: 'Pièce d’identité' })).toBeChecked()
    expect(within(dialog).getByRole('button', { name: 'Envoyer à 2 stagiaires' })).toBeEnabled()
  })

  it('envoie un message individuel à chaque stagiaire, avec ses propres pièces, puis le confirme', async () => {
    const calls = mockSendMessage()
    renderPanel()
    const dialog = await openReminder()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Envoyer à 2 stagiaires' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(calls.bodies).toHaveLength(2)
    const byRecipient = Object.fromEntries(calls.bodies.map((body) => [body.recipientIds[0], body]))
    expect(byRecipient[lea.id].content).toMatch(/\n\n- Diplôme\n\nSi vous avez des questions à ce sujet, je suis à votre disposition\.$/)
    expect(byRecipient[omar.id].content).toMatch(/\n\n- Pièce d’identité\n\nSi vous avez des questions/)
    expect(byRecipient[lea.id].filter).toBeUndefined()
    expect(await screen.findByRole('status')).toHaveTextContent('Relance envoyée à 2 stagiaires.')
  })

  it('n’envoie qu’aux stagiaires cochés, avec le texte modifié', async () => {
    const calls = mockSendMessage()
    renderPanel()
    const dialog = await openReminder()
    const message = within(dialog).getByRole('textbox', { name: /Message/ })
    await userEvent.clear(message)
    await userEvent.type(message, 'Rappel :')
    await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Omar Benali' }))
    expect(within(dialog).getByRole('checkbox', { name: 'Pièce d’identité' })).toBeDisabled()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Envoyer à 1 stagiaire' }))

    await waitFor(() => expect(calls.bodies).toHaveLength(1))
    expect(calls.bodies[0]).toEqual({ recipientIds: [lea.id], content: 'Rappel :\n\n- Diplôme\n\nSi vous avez des questions à ce sujet, je suis à votre disposition.' })
  })

  it('écarte un stagiaire dont toutes les pièces sont décochées', async () => {
    renderPanel()
    const dialog = await openReminder()
    await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Diplôme' }))
    expect(within(dialog).getByRole('button', { name: 'Envoyer à 1 stagiaire' })).toBeEnabled()
    await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Omar Benali' }))
    expect(within(dialog).getByRole('button', { name: 'Envoyer' })).toBeDisabled()
  })

  it('refuse un message vide sans rien envoyer', async () => {
    const calls = mockSendMessage()
    renderPanel()
    const dialog = await openReminder()
    await userEvent.clear(within(dialog).getByRole('textbox', { name: /Message/ }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Envoyer à 2 stagiaires' }))
    expect(await within(dialog).findByText('Le message est obligatoire.')).toBeInTheDocument()
    expect(calls.bodies).toHaveLength(0)
  })

  it('garde la boîte ouverte sur un échec partiel, avec seulement les stagiaires à relancer encore', async () => {
    const bodies = []
    server.use(
      http.post(`${API_URL}/messages/send`, async ({ request }) => {
        const body = await request.json()
        bodies.push(body)
        if (body.recipientIds[0] === omar.id) {
          return HttpResponse.json({ status: 403, message: 'Refusé', details: [] }, { status: 403 })
        }
        return HttpResponse.json({ id: 1, content: body.content, recipients: [], isGroup: false }, { status: 201 })
      }),
    )
    renderPanel()
    const dialog = await openReminder()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Envoyer à 2 stagiaires' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Omar Benali : Refusé')
    expect(within(dialog).getByText(/Relance envoyée à 1 stagiaire\./)).toBeInTheDocument()
    expect(within(dialog).queryByRole('group', { name: 'Léa Petit' })).not.toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Envoyer à 1 stagiaire' })).toBeEnabled()
  })

  it('se ferme avec Échap sans rien envoyer', async () => {
    const calls = mockSendMessage()
    renderPanel()
    await openReminder()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(calls.bodies).toHaveLength(0)
  })

  it('est aussi proposée au formateur de la formation', async () => {
    renderPanel({ role: 'ADMIN' })
    expect(await remindButton()).toBeInTheDocument()
  })

  it('n’a aucune violation d’accessibilité, boîte ouverte', async () => {
    const { container } = renderPanel()
    await openReminder()
    expect(await axe(container)).toHaveNoViolations()
  })
})
