import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockDocumentApi, trimmedUser } from '../../../test/documents'
import { renderWithProviders } from '../../../test/render'
import { USERS, mockSession } from '../../../test/session'
import { saveBlob } from '../../documents/saveBlob'
import QualificationsSection from './QualificationsSection'

vi.mock('../../documents/saveBlob', () => ({ saveBlob: vi.fn() }))

// Section « Parcours et qualifications » d'un formateur (NOTES-07, V2–V10, design D-5).
const formateur = { ...USERS.ADMIN, activated: true }
const suspendu = { ...formateur, isActive: false }

const file = (id, fileName, uploader = USERS.ADMIN) => ({
  id,
  fileName,
  fileSize: 2048,
  mimeType: 'application/pdf',
  uploadedBy: trimmedUser(uploader),
  formationId: null,
  inscriptionId: null,
  userId: formateur.id,
  createdAt: '2026-11-30T09:00:00Z',
})
const FILES = [file(701, 'CV Formateur.pdf'), file(702, 'Diplôme.pdf', USERS.SUPER_ADMIN)]

const pdf = (name) => new File(['contenu'], name, { type: 'application/pdf' })
const region = () => screen.findByRole('region', { name: 'Parcours et qualifications' })
const zoneIn = (section) => within(section).queryByRole('group', { name: 'Zone de dépôt de documents' })

function renderSection({ role = 'SUPER_ADMIN', owner = formateur } = {}) {
  mockSession(role)
  return renderWithProviders(<QualificationsSection owner={owner} />)
}

beforeEach(() => saveBlob.mockClear())

describe('QualificationsSection', () => {
  it('liste les fichiers du formateur, avec une aide sur leur usage', async () => {
    const { calls } = mockDocumentApi(FILES)
    renderSection()
    const section = await region()
    expect(within(section).getByRole('heading', { level: 2, name: 'Parcours et qualifications' })).toBeInTheDocument()
    expect(await within(section).findByText('CV Formateur.pdf')).toBeInTheDocument()
    expect(within(section).getByText('Diplôme.pdf')).toBeInTheDocument()
    expect(within(section).getByText(/Seuls le formateur et la chargée de formation/)).toBeInTheDocument()
    expect(calls.listUrls[0]).toContain(`userId=${formateur.id}`)
  })

  it('annonce l’absence de fichier', async () => {
    mockDocumentApi([])
    renderSection()
    const section = await region()
    expect(await within(section).findByText('Aucun fichier pour le moment')).toBeInTheDocument()
  })

  it('dépose les fichiers sur le compte du formateur', async () => {
    const { calls } = mockDocumentApi([])
    renderSection()
    const section = await region()
    await within(section).findByText('Aucun fichier pour le moment')
    fireEvent.drop(zoneIn(section), { dataTransfer: { files: [pdf('CV 2026.pdf')] } })
    expect(await within(section).findByText('1 document envoyé')).toBeInTheDocument()
    expect(calls.uploaded).toEqual([{ fileName: 'CV 2026.pdf', formationId: null, inscriptionId: null, userId: formateur.id }])
    expect(await within(section).findByText('CV 2026.pdf')).toBeInTheDocument()
  })

  it('le formateur supprime un fichier, même déposé par la chargée, après confirmation', async () => {
    const { calls } = mockDocumentApi(FILES)
    renderSection({ role: 'ADMIN', owner: USERS.ADMIN })
    const section = await region()
    await userEvent.click(await within(section).findByRole('button', { name: 'Supprimer Diplôme.pdf' }))
    const dialog = await screen.findByRole('dialog', { name: 'Supprimer ce fichier ?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Supprimer' }))
    await waitFor(() => expect(calls.deleted).toEqual([702]))
    expect(await within(section).findByText('Fichier supprimé')).toBeInTheDocument()
    await waitFor(() => expect(within(section).queryByText('Diplôme.pdf')).not.toBeInTheDocument())
  })

  it('télécharge un fichier sous son nom', async () => {
    mockDocumentApi(FILES)
    renderSection()
    const section = await region()
    await userEvent.click(await within(section).findByRole('button', { name: 'Télécharger CV Formateur.pdf' }))
    await waitFor(() => expect(saveBlob).toHaveBeenCalledWith(expect.anything(), 'CV Formateur.pdf'))
  })

  it('formateur suspendu : fichiers listés, pas de zone de dépôt, raison donnée', async () => {
    mockDocumentApi(FILES)
    renderSection({ owner: suspendu })
    const section = await region()
    expect(await within(section).findByText('CV Formateur.pdf')).toBeInTheDocument()
    expect(zoneIn(section)).not.toBeInTheDocument()
    expect(within(section).getByText(/compte est suspendu/)).toBeInTheDocument()
    expect(within(section).getByRole('button', { name: 'Supprimer CV Formateur.pdf' })).toBeInTheDocument()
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
    const { container } = renderSection({ role: 'ADMIN', owner: { ...formateur, id: 22 } })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(container).toBeEmptyDOMElement()
    expect(calls.list).toBe(0)
  })

  it('n’a aucune violation d’accessibilité', async () => {
    mockDocumentApi(FILES)
    const { container } = renderSection()
    await within(await region()).findByText('CV Formateur.pdf')
    expect(await axe(container)).toHaveNoViolations()
  })
})
