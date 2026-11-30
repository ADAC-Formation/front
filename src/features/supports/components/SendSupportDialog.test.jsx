import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, expect, it, vi } from 'vitest'
import { mockDocumentApi, trimmedUser } from '../../../test/documents'
import { AUTRE_FORMATEUR, FORMATIONS, mockFormationList } from '../../../test/formations'
import { renderWithProviders } from '../../../test/render'
import { USERS } from '../../../test/session'
import SendSupportDialog from './SendSupportDialog'

// Boîte « Envoyer » d'un support (NOTES-08, K5–K7, design D-5) : formations non archivées du formateur
// propriétaire, une copie par formation cochée, récapitulatif dans la boîte.
const SUPPORT = {
  id: 801,
  fileName: 'Diaporama.pdf',
  fileSize: 2048,
  mimeType: 'application/pdf',
  uploadedBy: trimmedUser(USERS.ADMIN),
  formationId: null,
  inscriptionId: null,
  userId: USERS.ADMIN.id,
  category: 'LIBRARY',
  createdAt: '2026-11-30T09:00:00Z',
}

const PSC1 = 'Premiers secours PSC1 — du 10 mars 2026 au 12 mars 2026'
const SECOND = { ...FORMATIONS[0], id: 104, intitule: 'Premiers secours, session 2' }
const SECOND_LABEL = 'Premiers secours, session 2 — du 10 mars 2026 au 12 mars 2026'

function renderDialog({ owner = USERS.ADMIN, formations = [...FORMATIONS, SECOND], errors } = {}) {
  mockFormationList(formations)
  const api = mockDocumentApi([SUPPORT], { errors })
  const onClose = vi.fn()
  const view = renderWithProviders(<SendSupportDialog support={SUPPORT} owner={owner} onClose={onClose} />)
  return { api, onClose, ...view }
}

const dialog = () => screen.findByRole('dialog', { name: 'Envoyer « Diaporama.pdf »' })
const sendButton = (box) => within(box).getByRole('button', { name: 'Envoyer' })

describe('SendSupportDialog', () => {
  it('propose seulement les formations non archivées du formateur propriétaire', async () => {
    renderDialog()
    const box = await dialog()
    expect(await within(box).findByRole('checkbox', { name: PSC1 })).toBeInTheDocument()
    expect(within(box).getByRole('checkbox', { name: SECOND_LABEL })).toBeInTheDocument()
    expect(within(box).queryByRole('checkbox', { name: /Excel niveau 1/ })).not.toBeInTheDocument()
    expect(within(box).queryByRole('checkbox', { name: /Gestes et postures/ })).not.toBeInTheDocument()
  })

  it('pour la chargée sur la fiche d’un autre formateur, propose les formations de ce formateur', async () => {
    renderDialog({ owner: AUTRE_FORMATEUR })
    const box = await dialog()
    expect(await within(box).findByRole('checkbox', { name: /Excel niveau 1/ })).toBeInTheDocument()
    expect(within(box).queryByRole('checkbox', { name: PSC1 })).not.toBeInTheDocument()
  })

  it('ne permet pas d’envoyer sans formation cochée', async () => {
    const { api } = renderDialog()
    const box = await dialog()
    await within(box).findByRole('checkbox', { name: PSC1 })
    expect(sendButton(box)).toBeDisabled()
    expect(api.calls.copied).toEqual([])
  })

  it('envoie une copie dans chaque formation cochée et nomme les formations servies', async () => {
    const { api } = renderDialog()
    const box = await dialog()
    await userEvent.click(await within(box).findByRole('checkbox', { name: PSC1 }))
    await userEvent.click(within(box).getByRole('checkbox', { name: SECOND_LABEL }))
    await userEvent.click(sendButton(box))
    expect(await within(box).findByText('Envoyé dans : Premiers secours PSC1, Premiers secours, session 2.')).toBeInTheDocument()
    expect(api.calls.copied).toEqual([
      { id: 801, formationId: 101 },
      { id: 801, formationId: 104 },
    ])
  })

  it('nomme chaque échec avec le message du back, sans perdre les réussites', async () => {
    renderDialog({ errors: { copy: (formationId) => (formationId === 104 ? { status: 409, message: 'La formation est archivée' } : null) } })
    const box = await dialog()
    await userEvent.click(await within(box).findByRole('checkbox', { name: PSC1 }))
    await userEvent.click(within(box).getByRole('checkbox', { name: SECOND_LABEL }))
    await userEvent.click(sendButton(box))
    expect(await within(box).findByText('Envoyé dans : Premiers secours PSC1.')).toBeInTheDocument()
    expect(
      within(box).getByText('Envoi impossible : Premiers secours, session 2 (La formation est archivée).'),
    ).toBeInTheDocument()
  })

  it('le dit quand le formateur n’a aucune formation active', async () => {
    renderDialog({ formations: [FORMATIONS[2]] })
    const box = await dialog()
    expect(await within(box).findByText('Aucune formation active pour ce formateur')).toBeInTheDocument()
    expect(within(box).queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('« Annuler » ferme la boîte sans rien envoyer, Échap aussi', async () => {
    const { api, onClose } = renderDialog()
    const box = await dialog()
    await userEvent.click(within(box).getByRole('button', { name: 'Annuler' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)
    expect(api.calls.copied).toEqual([])
  })

  it('après l’envoi, propose « Fermer »', async () => {
    const { onClose } = renderDialog()
    const box = await dialog()
    await userEvent.click(await within(box).findByRole('checkbox', { name: PSC1 }))
    await userEvent.click(sendButton(box))
    await within(box).findByText('Envoyé dans : Premiers secours PSC1.')
    await userEvent.click(within(box).getByRole('button', { name: 'Fermer' }))
    await waitFor(() => expect(onClose).toHaveBeenCalled())
  })

  it('n’a aucune violation d’accessibilité', async () => {
    const { container } = renderDialog()
    const box = await dialog()
    await within(box).findByRole('checkbox', { name: PSC1 })
    expect(await axe(container)).toHaveNoViolations()
  })
})
