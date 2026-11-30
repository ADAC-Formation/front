import { screen, within } from '@testing-library/react'
import { axe } from 'jest-axe'
import ManagementMenu from './ManagementMenu'
import { renderWithProviders } from '../../../test/render'
import { mockSession } from '../../../test/session'

function renderMenu(role) {
  mockSession(role)
  return renderWithProviders(<ManagementMenu />, { route: '/admin/gestion', withSession: true })
}

const tile = (name) => screen.getByRole('heading', { level: 2, name }).closest('article')

describe('ManagementMenu', () => {
  it.each(['SUPER_ADMIN', 'ADMIN'])('%s peut revenir au tableau de bord', async (role) => {
    renderMenu(role)
    expect(await screen.findByRole('link', { name: 'Retour' })).toHaveAttribute('href', '/')
  })

  it('la chargée de formation voit trois tuiles : Formations, Documents et Profils', async () => {
    renderMenu('SUPER_ADMIN')
    expect(await screen.findByRole('heading', { level: 1, name: 'Gestion' })).toBeInTheDocument()
    await screen.findByRole('heading', { level: 2, name: 'Documents' })
    const titles = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)
    expect(titles).toEqual(['Formations', 'Documents', 'Profils'])
    expect(screen.getAllByRole('article')).toHaveLength(3)
  })

  describe('actions des tuiles selon le rôle', () => {
    it('la chargée de formation peut créer une formation et un type de document', async () => {
      renderMenu('SUPER_ADMIN')
      expect(await screen.findByRole('link', { name: 'Créer une nouvelle formation' })).toHaveAttribute(
        'href',
        '/formations/creer',
      )
      const documents = within(tile('Documents'))
      expect(documents.getByRole('link', { name: 'Créer un type de document' })).toHaveAttribute(
        'href',
        '/admin/documents/nouveau',
      )
      expect(documents.getByRole('link', { name: 'Consulter les types existants' })).toHaveAttribute(
        'href',
        '/admin/documents',
      )
    })

    it('le formateur voit Formations, Documents et Profils, sans action de création (elle mène à « Accès refusé »)', async () => {
      renderMenu('ADMIN')
      expect(await screen.findByRole('link', { name: 'Consulter formations existantes' })).toHaveAttribute(
        'href',
        '/admin/formations',
      )
      const titles = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)
      expect(titles).toEqual(['Formations', 'Documents', 'Profils'])
      expect(screen.queryByRole('link', { name: /^Créer/ })).not.toBeInTheDocument()
      expect(screen.queryByRole('link', { name: /type de document|types existants/i })).not.toBeInTheDocument()
    })

    // NOTES-08 (K1, K9) : sa tuile « Documents » mène à « Mes documents », jamais au catalogue.
    it('la tuile Documents du formateur mène à « Mes documents »', async () => {
      renderMenu('ADMIN')
      expect(await screen.findByRole('link', { name: 'Mes documents' })).toHaveAttribute('href', '/mes-documents')
    })

    it('la chargée de formation n’a pas de lien « Mes documents »', async () => {
      renderMenu('SUPER_ADMIN')
      await screen.findByRole('link', { name: 'Consulter les types existants' })
      expect(screen.queryByRole('link', { name: 'Mes documents' })).not.toBeInTheDocument()
    })
  })

  // Profils : deux liens de liste, comme les autres tuiles ; la création se fait depuis chaque liste.
  describe('tuile Profils', () => {
    it.each(['SUPER_ADMIN', 'ADMIN'])('%s : « Liste des stagiaires » et « Liste des formateurs », sans création', async (role) => {
      renderMenu(role)
      await screen.findByRole('heading', { level: 2, name: 'Profils' })
      const profiles = within(tile('Profils'))
      expect(profiles.getAllByRole('link').map((link) => link.textContent)).toEqual([
        'Liste des stagiaires',
        'Liste des formateurs',
      ])
      expect(profiles.getByRole('link', { name: 'Liste des stagiaires' })).toHaveAttribute('href', '/admin/stagiaires')
      expect(profiles.getByRole('link', { name: 'Liste des formateurs' })).toHaveAttribute('href', '/admin/formateurs')
      expect(profiles.queryByRole('group')).not.toBeInTheDocument()
      expect(profiles.queryByRole('heading', { level: 3 })).not.toBeInTheDocument()
    })
  })

  describe('gestion des catégories (action de la tuile Formations)', () => {
    it('la chargée de formation gère les catégories depuis la tuile Formations', async () => {
      renderMenu('SUPER_ADMIN')
      const link = await screen.findByRole('link', { name: 'Gérer les catégories' })
      expect(link).toHaveAttribute('href', '/formations/categories')
      expect(link.closest('article')).toHaveTextContent('Formations')
    })

    it("n'ajoute pas de tuile « Catégories » : les catégories ne concernent que les formations", async () => {
      renderMenu('SUPER_ADMIN')
      await screen.findByRole('link', { name: 'Gérer les catégories' })
      expect(screen.queryByRole('heading', { level: 2, name: 'Catégories' })).not.toBeInTheDocument()
    })

    it("le formateur n'a pas l'action", async () => {
      renderMenu('ADMIN')
      await screen.findByRole('link', { name: 'Consulter formations existantes' })
      expect(screen.queryByRole('link', { name: 'Gérer les catégories' })).not.toBeInTheDocument()
    })
  })

  // L'import Excel des comptes se lance depuis les pages Formateurs et Stagiaires (NOTES-09), pas d'ici.
  it("n'offre pas l'import Excel des comptes", async () => {
    renderMenu('SUPER_ADMIN')
    await screen.findByRole('heading', { level: 2, name: 'Documents' })
    expect(screen.queryByRole('link', { name: 'Importer depuis Excel' })).not.toBeInTheDocument()
  })

  it("n'a aucune violation d'accessibilité (jest-axe)", async () => {
    const { container } = renderMenu('SUPER_ADMIN')
    await screen.findByRole('link', { name: 'Retour' })
    expect(await axe(container)).toHaveNoViolations()
  })
})
