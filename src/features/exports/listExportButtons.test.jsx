import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { HttpResponse, http } from 'msw'
import { Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AccountListPage from '../accounts/pages/AccountListPage'
import FormationListPage from '../formations/pages/FormationListPage'
import { FORMATEURS, STAGIAIRES, mockAccountList } from '../../test/accounts'
import { mockCategories } from '../../test/categories'
import { FORMATIONS, apiError, mockFormationList, mockUserInscriptions } from '../../test/formations'
import { server } from '../../test/msw/server'
import { renderWithProviders } from '../../test/render'
import { API_URL, mockSession } from '../../test/session'
import { EXPORT_ERROR } from './useExcelExport'

// Bouton « Télécharger (Excel) » des listes (E2, E4, E5). L'écrivain est mocké ; `toFile` peut rester en
// attente pour observer l'état « Préparation du fichier… ».
const toFile = vi.fn()
const writeExcelFile = vi.fn(() => ({ toFile }))
vi.mock('write-excel-file/browser', () => ({ default: (...args) => writeExcelFile(...args) }))

const EXPORT = 'Télécharger'
const exportButton = () => screen.findByRole('button', { name: EXPORT })
const writtenRows = () => writeExcelFile.mock.calls[0][0]

function renderFormations(role) {
  mockSession(role)
  mockCategories()
  return renderWithProviders(
    <Routes>
      <Route path="/formations" element={<FormationListPage />} />
    </Routes>,
    { route: '/formations', withSession: true },
  )
}

function renderAccounts(kind, role) {
  mockSession(role)
  return renderWithProviders(
    <Routes>
      <Route path="/admin/:kind" element={<AccountListPage kind={kind} />} />
    </Routes>,
    { route: `/admin/${kind}`, withSession: true },
  )
}

beforeEach(() => {
  writeExcelFile.mockClear()
  toFile.mockReset()
  toFile.mockResolvedValue(undefined)
})

describe('liste des formations', () => {
  it('chargée de formation : exporte toutes les formations, même filtrée sur « Archivées » (E2)', async () => {
    mockFormationList()
    renderFormations('SUPER_ADMIN')
    await screen.findByRole('link', { name: /Premiers secours PSC1/ })
    await userEvent.click(screen.getByRole('radio', { name: 'Archivées' }))
    await screen.findByRole('link', { name: /Gestes et postures/ })

    await userEvent.click(await exportButton())
    await waitFor(() => expect(toFile).toHaveBeenCalledTimes(1))
    expect(writtenRows()).toHaveLength(FORMATIONS.length)
    expect(toFile.mock.calls[0][0]).toMatch(/^formations-\d{4}-\d{2}-\d{2}\.xlsx$/)
  })

  it('désactive le bouton et affiche « Préparation du fichier… » pendant la préparation', async () => {
    let finish
    toFile.mockReturnValue(new Promise((resolve) => (finish = resolve)))
    mockFormationList()
    renderFormations('SUPER_ADMIN')
    await userEvent.click(await exportButton())

    const busy = await screen.findByRole('button', { name: 'Préparation du fichier…' })
    expect(busy).toBeDisabled()
    finish()
    expect(await exportButton()).toBeEnabled()
  })

  it('affiche un message si la liste complète ne se charge pas, sans écrire de fichier', async () => {
    server.use(
      http.get(`${API_URL}/formations`, ({ request }) =>
        new URL(request.url).searchParams.get('status')
          ? HttpResponse.json(FORMATIONS.filter((formation) => formation.status === 'ACTIVE'))
          : apiError(500, 'Erreur serveur'),
      ),
    )
    renderFormations('SUPER_ADMIN')
    await userEvent.click(await exportButton())

    expect(await screen.findByText(EXPORT_ERROR)).toBeInTheDocument()
    expect(writeExcelFile).not.toHaveBeenCalled()
  })

  it.each(['ADMIN', 'STAGIAIRE'])('%s : pas de bouton (E5)', async (role) => {
    mockFormationList()
    renderFormations(role)
    await screen.findByRole('heading', { level: 1 })
    await screen.findByRole('link', { name: /Premiers secours PSC1/ })
    expect(screen.queryByRole('button', { name: EXPORT })).not.toBeInTheDocument()
  })

  it('n’a aucune violation jest-axe, bouton et message d’erreur affichés', async () => {
    server.use(http.get(`${API_URL}/formations`, () => apiError(500, 'Erreur serveur')))
    const { container } = renderFormations('SUPER_ADMIN')
    await userEvent.click(await exportButton())
    await screen.findByText(EXPORT_ERROR)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('liste des stagiaires', () => {
  it('chargée de formation : exporte tous les stagiaires avec leurs formations (E3, E4)', async () => {
    mockAccountList('stagiaires', STAGIAIRES)
    const lea = mockUserInscriptions(STAGIAIRES[0].id, [{ id: 1, formation: FORMATIONS[0] }])
    const omar = mockUserInscriptions(STAGIAIRES[1].id, [])
    renderAccounts('stagiaires', 'SUPER_ADMIN')
    await screen.findByRole('link', { name: 'Léa Petit' })
    await userEvent.click(screen.getByRole('radio', { name: 'Actifs' }))

    await userEvent.click(await exportButton())
    await waitFor(() => expect(toFile).toHaveBeenCalledTimes(1))
    expect(writtenRows()).toHaveLength(STAGIAIRES.length)
    expect(lea.count).toBe(1)
    expect(omar.count).toBe(1)
    expect(toFile.mock.calls[0][0]).toMatch(/^stagiaires-\d{4}-\d{2}-\d{2}\.xlsx$/)
  })

  it('affiche le message d’erreur si les inscriptions d’un stagiaire ne se chargent pas', async () => {
    mockAccountList('stagiaires', STAGIAIRES)
    mockUserInscriptions(STAGIAIRES[0].id, [])
    mockUserInscriptions(STAGIAIRES[1].id, [], { errorStatus: 500 })
    renderAccounts('stagiaires', 'SUPER_ADMIN')
    await userEvent.click(await exportButton())

    expect(await screen.findByText(EXPORT_ERROR)).toBeInTheDocument()
    expect(writeExcelFile).not.toHaveBeenCalled()
  })

  it('n’a aucune violation jest-axe, bouton affiché', async () => {
    mockAccountList('stagiaires', STAGIAIRES)
    const { container } = renderAccounts('stagiaires', 'SUPER_ADMIN')
    await exportButton()
    await screen.findByRole('link', { name: 'Léa Petit' })
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('liste des formateurs', () => {
  it('chargée de formation : exporte tous les formateurs', async () => {
    mockAccountList('formateurs', FORMATEURS)
    mockFormationList()
    renderAccounts('formateurs', 'SUPER_ADMIN')
    await userEvent.click(await exportButton())
    await waitFor(() => expect(toFile).toHaveBeenCalledTimes(1))
    expect(writtenRows()).toHaveLength(FORMATEURS.length)
    expect(toFile.mock.calls[0][0]).toMatch(/^formateurs-\d{4}-\d{2}-\d{2}\.xlsx$/)
  })

  it('formateur : pas de bouton (E5)', async () => {
    mockAccountList('formateurs', FORMATEURS)
    renderAccounts('formateurs', 'ADMIN')
    await screen.findByRole('link', { name: 'Anne Martin' })
    expect(screen.queryByRole('button', { name: EXPORT })).not.toBeInTheDocument()
  })
})
