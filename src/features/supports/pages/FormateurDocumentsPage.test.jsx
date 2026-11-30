import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, expect, it } from 'vitest'
import { mockDocumentApi, trimmedUser } from '../../../test/documents'
import { FORMATIONS, mockFormationList } from '../../../test/formations'
import { renderWithProviders } from '../../../test/render'
import { USERS, mockSession } from '../../../test/session'
import FormateurDocumentsPage from './FormateurDocumentsPage'

// « Mes documents » du formateur (NOTES-08, K2, K9) : trois onglets, le premier ouvert.
const accountFile = (id, fileName, category) => ({
  id,
  fileName,
  fileSize: 2048,
  mimeType: 'application/pdf',
  uploadedBy: trimmedUser(USERS.ADMIN),
  formationId: null,
  inscriptionId: null,
  userId: USERS.ADMIN.id,
  category,
  createdAt: '2026-11-30T09:00:00Z',
})
const DOCS = [
  accountFile(701, 'CV Formateur.pdf', 'QUALIFICATION'),
  accountFile(801, 'Diaporama.pdf', 'LIBRARY'),
  { ...accountFile(901, 'Support PSC1.pdf', null), formationId: 101, userId: null },
]

const TABS = ['Parcours et qualifications', 'Supports à envoyer', 'Envoyés dans mes formations']
const panel = (name) => screen.findByRole('tabpanel', { name })

function renderPage() {
  mockSession('ADMIN')
  mockFormationList([FORMATIONS[0]])
  mockDocumentApi(DOCS, { uploader: USERS.ADMIN })
  return renderWithProviders(<FormateurDocumentsPage />, { route: '/mes-documents', withSession: true })
}

describe('FormateurDocumentsPage', () => {
  it('a le titre « Mes documents », un retour vers Gestion et trois onglets dans l’ordre', async () => {
    renderPage()
    expect(await screen.findByRole('heading', { level: 1, name: 'Mes documents' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Retour/ })).toHaveAttribute('href', '/admin/gestion')
    expect((await screen.findAllByRole('tab')).map((tab) => tab.textContent)).toEqual(TABS)
    expect(screen.getByRole('tab', { name: 'Parcours et qualifications' })).toHaveAttribute('aria-selected', 'true')
  })

  it('ouvre « Parcours et qualifications » avec les qualifications seulement', async () => {
    renderPage()
    const qualifications = await panel('Parcours et qualifications')
    expect(await within(qualifications).findByText('CV Formateur.pdf')).toBeInTheDocument()
    expect(within(qualifications).queryByText('Diaporama.pdf')).not.toBeInTheDocument()
  })

  it('« Supports à envoyer » liste les supports avec « Envoyer »', async () => {
    renderPage()
    await userEvent.click(await screen.findByRole('tab', { name: 'Supports à envoyer' }))
    const supports = await panel('Supports à envoyer')
    expect(await within(supports).findByRole('button', { name: 'Envoyer Diaporama.pdf' })).toBeInTheDocument()
    expect(within(supports).queryByText('CV Formateur.pdf')).not.toBeInTheDocument()
  })

  it('« Envoyés dans mes formations » : ses dépôts, avec le lien vers la formation, en lecture seule', async () => {
    renderPage()
    await userEvent.click(await screen.findByRole('tab', { name: 'Envoyés dans mes formations' }))
    const sent = await panel('Envoyés dans mes formations')
    const item = (await within(sent).findByText('Support PSC1.pdf')).closest('li')
    expect(within(item).getByRole('link', { name: 'Premiers secours PSC1' })).toHaveAttribute('href', '/formations/101')
    expect(within(sent).queryByRole('group', { name: 'Zone de dépôt de documents' })).not.toBeInTheDocument()
    expect(within(sent).queryByRole('button', { name: /^Supprimer/ })).not.toBeInTheDocument()
  })

  it('n’a aucune violation d’accessibilité', async () => {
    const { container } = renderPage()
    await within(await panel('Parcours et qualifications')).findByText('CV Formateur.pdf')
    expect(await axe(container)).toHaveNoViolations()
  })
})
