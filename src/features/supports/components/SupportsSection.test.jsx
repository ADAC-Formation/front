import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockDocumentApi, trimmedUser } from '../../../test/documents'
import { FORMATIONS, mockFormationList } from '../../../test/formations'
import { renderWithProviders } from '../../../test/render'
import { USERS, mockSession } from '../../../test/session'
import { saveBlob } from '../../documents/saveBlob'
import SupportsSection from './SupportsSection'

vi.mock('../../documents/saveBlob', () => ({ saveBlob: vi.fn() }))

// Section « Supports à envoyer » d'un formateur (NOTES-08, K2–K9, design D-5).
const formateur = { ...USERS.ADMIN, activated: true }
const suspendu = { ...formateur, isActive: false }

const file = (id, fileName, category, uploader = USERS.ADMIN) => ({
  id,
  fileName,
  fileSize: 2048,
  mimeType: 'application/pdf',
  uploadedBy: trimmedUser(uploader),
  formationId: null,
  inscriptionId: null,
  userId: formateur.id,
  category,
  createdAt: '2026-11-30T09:00:00Z',
})
const FILES = [
  file(801, 'Diaporama.pdf', 'LIBRARY'),
  file(802, 'Fiche réflexe.pdf', 'LIBRARY', USERS.SUPER_ADMIN),
  file(701, 'CV Formateur.pdf', 'QUALIFICATION'),
]

const pdf = (name) => new File(['contenu'], name, { type: 'application/pdf' })
const region = () => screen.findByRole('region', { name: 'Supports à envoyer' })
const zoneIn = (section) => within(section).queryByRole('group', { name: 'Zone de dépôt de documents' })

function renderSection({ role = 'ADMIN', owner = formateur } = {}) {
  mockSession(role)
  mockFormationList(FORMATIONS)
  return renderWithProviders(<SupportsSection owner={owner} />)
}

beforeEach(() => saveBlob.mockClear())

describe('SupportsSection', () => {
  it('liste les supports seulement, chacun avec Télécharger, Supprimer et Envoyer', async () => {
    const { calls } = mockDocumentApi(FILES)
    renderSection()
    const section = await region()
    expect(within(section).getByRole('heading', { level: 2, name: 'Supports à envoyer' })).toBeInTheDocument()
    expect(await within(section).findByText('Diaporama.pdf')).toBeInTheDocument()
    expect(within(section).getByText('Fiche réflexe.pdf')).toBeInTheDocument()
    expect(within(section).queryByText('CV Formateur.pdf')).not.toBeInTheDocument()
    for (const action of ['Télécharger', 'Supprimer', 'Envoyer']) {
      expect(within(section).getByRole('button', { name: `${action} Diaporama.pdf` })).toBeInTheDocument()
    }
    expect(calls.listUrls[0]).toContain(`userId=${formateur.id}`)
    expect(calls.listUrls[0]).toContain('category=LIBRARY')
  })

  it('annonce l’absence de support', async () => {
    mockDocumentApi([])
    renderSection()
    expect(await within(await region()).findByText('Aucun support pour le moment')).toBeInTheDocument()
  })

  it('dépose les fichiers comme supports', async () => {
    const { calls } = mockDocumentApi([])
    renderSection()
    const section = await region()
    await within(section).findByText('Aucun support pour le moment')
    fireEvent.drop(zoneIn(section), { dataTransfer: { files: [pdf('Exercices.pdf')] } })
    expect(await within(section).findByText('1 document envoyé')).toBeInTheDocument()
    expect(calls.uploaded).toEqual([
      { fileName: 'Exercices.pdf', formationId: null, inscriptionId: null, userId: formateur.id, category: 'LIBRARY' },
    ])
    expect(await within(section).findByText('Exercices.pdf')).toBeInTheDocument()
  })

  it('supprime un support après confirmation', async () => {
    const { calls } = mockDocumentApi(FILES)
    renderSection()
    const section = await region()
    await userEvent.click(await within(section).findByRole('button', { name: 'Supprimer Fiche réflexe.pdf' }))
    const dialog = await screen.findByRole('dialog', { name: 'Supprimer ce support ?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Supprimer' }))
    await waitFor(() => expect(calls.deleted).toEqual([802]))
    expect(await within(section).findByText('Support supprimé')).toBeInTheDocument()
  })

  it('télécharge un support sous son nom', async () => {
    mockDocumentApi(FILES)
    renderSection()
    const section = await region()
    await userEvent.click(await within(section).findByRole('button', { name: 'Télécharger Diaporama.pdf' }))
    await waitFor(() => expect(saveBlob).toHaveBeenCalledWith(expect.anything(), 'Diaporama.pdf'))
  })

  it('« Envoyer » ouvre la boîte du support, et le focus revient au bouton à la fermeture', async () => {
    mockDocumentApi(FILES)
    renderSection()
    const section = await region()
    const trigger = await within(section).findByRole('button', { name: 'Envoyer Diaporama.pdf' })
    await userEvent.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Envoyer « Diaporama.pdf »' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Annuler' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('compte suspendu : supports listés, sans zone de dépôt, raison donnée', async () => {
    mockDocumentApi(FILES)
    renderSection({ role: 'SUPER_ADMIN', owner: suspendu })
    const section = await region()
    expect(await within(section).findByText('Diaporama.pdf')).toBeInTheDocument()
    expect(zoneIn(section)).not.toBeInTheDocument()
    expect(within(section).getByText(/compte est suspendu/)).toBeInTheDocument()
  })

  it('affiche l’erreur de chargement avec « Réessayer »', async () => {
    mockDocumentApi(FILES, { errors: { list: { status: 500, message: 'Erreur serveur' } } })
    renderSection()
    const section = await region()
    expect(await within(section).findByText('Erreur serveur')).toBeInTheDocument()
    expect(within(section).getByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })

  it('ne rend rien et n’appelle rien pour un formateur sur le compte d’un autre', async () => {
    const { calls } = mockDocumentApi(FILES)
    const { container } = renderSection({ owner: { ...formateur, id: 22 } })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(container).toBeEmptyDOMElement()
    expect(calls.list).toBe(0)
  })

  it('n’a aucune violation d’accessibilité', async () => {
    mockDocumentApi(FILES)
    const { container } = renderSection()
    await within(await region()).findByText('Diaporama.pdf')
    expect(await axe(container)).toHaveNoViolations()
  })
})
