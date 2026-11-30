// RGAA 12.1 (audit du 2026-11-28) : un menu de navigation principal, en haut à gauche, sur toutes les pages
// d'une personne connectée (le plan du site est le second système de navigation).
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { renderWithProviders } from '../../../test/render'
import { mockNoSession, mockSession } from '../../../test/session'
import MainMenu from './MainMenu'

function renderMenu(role, route = '/') {
  if (role) mockSession(role)
  else mockNoSession()
  return renderWithProviders(<MainMenu />, { withSession: true, route })
}

const openMenu = async () => {
  await userEvent.click(await screen.findByRole('button', { name: 'Menu' }))
  return screen.getAllByRole('list')[0]
}
// Rubriques de premier niveau seulement (les sous-rubriques de « Gestion » sont dans une liste imbriquée).
const topLevelNames = (list) => [...list.children].map((item) => item.firstElementChild.textContent)
const linkNames = (list) => within(list).getAllByRole('link').map((link) => link.textContent)
const submenuOf = (list, name) => within(list).getByRole('link', { name }).closest('li').querySelector('ul')

describe('MainMenu', () => {
  it('n’apparaît pas sans session (pages publiques)', async () => {
    renderMenu(null, '/login')
    await waitFor(() => expect(screen.queryByRole('navigation')).not.toBeInTheDocument())
    expect(screen.queryByRole('button', { name: 'Menu' })).not.toBeInTheDocument()
  })

  it('stagiaire : un repère « Menu principal », un bouton fermé, puis les cinq rubriques', async () => {
    renderMenu('STAGIAIRE')
    expect(await screen.findByRole('navigation', { name: 'Menu principal' })).toBeInTheDocument()
    const button = screen.getByRole('button', { name: 'Menu' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    const list = await openMenu()
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveAttribute('aria-controls', list.closest('[id]').id)
    expect(linkNames(list)).toEqual(['Accueil', 'Formations', 'Messages', 'Notifications', 'Profil'])
    expect(within(list).getByRole('link', { name: 'Profil' })).toHaveAttribute('href', '/profile')
    expect(screen.getAllByRole('list')).toHaveLength(1)
  })

  // Les formations se gèrent sous « Gestion » : pas de rubrique « Formations » de premier niveau pour ces rôles.
  it.each(['SUPER_ADMIN', 'ADMIN'])('%s : « Gestion » juste sous Accueil, puis Messages, Notifications, Profil', async (role) => {
    renderMenu(role)
    const list = await openMenu()
    expect(topLevelNames(list)).toEqual(['Accueil', 'Gestion', 'Messages', 'Notifications', 'Profil'])
    expect(within(list).getByRole('link', { name: 'Gestion' })).toHaveAttribute('href', '/admin/gestion')
  })

  // Sous « Gestion », les rubriques de la page Gestion (G32) : Formations, Documents, Profils (Stagiaires, Formateurs).
  it('chargée de formation : sous « Gestion », Formations, Documents et Profils (Stagiaires, Formateurs)', async () => {
    renderMenu('SUPER_ADMIN')
    const submenu = submenuOf(await openMenu(), 'Gestion')
    expect(topLevelNames(submenu)).toEqual(['Formations', 'Documents', 'Profils'])
    expect(within(submenu).getByRole('link', { name: 'Formations' })).toHaveAttribute('href', '/admin/formations')
    expect(within(submenu).getByRole('link', { name: 'Documents' })).toHaveAttribute('href', '/admin/documents')
    const profiles = [...submenu.children][2].querySelector('ul')
    expect(linkNames(profiles)).toEqual(['Stagiaires', 'Formateurs'])
    expect(within(profiles).getByRole('link', { name: 'Formateurs' })).toHaveAttribute('href', '/admin/formateurs')
    expect(within(profiles).getByRole('link', { name: 'Stagiaires' })).toHaveAttribute('href', '/admin/stagiaires')
  })

  // NOTES-08 (K1) : comme sa page Gestion, sa rubrique « Documents » mène à « Mes documents », jamais au catalogue.
  it('formateur : sous « Gestion », Documents mène à « Mes documents » (le catalogue reste réservé à la chargée)', async () => {
    renderMenu('ADMIN')
    const submenu = submenuOf(await openMenu(), 'Gestion')
    expect(topLevelNames(submenu)).toEqual(['Formations', 'Documents', 'Profils'])
    expect(within(submenu).getByRole('link', { name: 'Documents' })).toHaveAttribute('href', '/mes-documents')
  })

  it('signale la page en cours (aria-current), et seulement elle', async () => {
    renderMenu('STAGIAIRE', '/formations')
    const list = await openMenu()
    expect(within(list).getByRole('link', { name: 'Formations' })).toHaveAttribute('aria-current', 'page')
    expect(within(list).getByRole('link', { name: 'Accueil' })).not.toHaveAttribute('aria-current')
  })

  it('se ferme sur Échap et rend le focus au bouton', async () => {
    renderMenu('STAGIAIRE')
    await openMenu()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveFocus()
  })

  it('se ferme quand on suit un lien', async () => {
    renderMenu('STAGIAIRE')
    const list = await openMenu()
    await userEvent.click(within(list).getByRole('link', { name: 'Messages' }))
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('se ferme au clic ailleurs dans la page', async () => {
    renderMenu('STAGIAIRE')
    await openMenu()
    await userEvent.click(document.body)
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('n’a aucune violation jest-axe, menu ouvert', async () => {
    const { container } = renderMenu('SUPER_ADMIN')
    await openMenu()
    expect(await axe(container)).toHaveNoViolations()
  })
})
