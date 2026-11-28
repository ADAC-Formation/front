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
  return screen.getByRole('list')
}
const linkNames = (list) => within(list).getAllByRole('link').map((link) => link.textContent)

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
  })

  it.each(['SUPER_ADMIN', 'ADMIN'])('%s : ajoute « Gestion »', async (role) => {
    renderMenu(role)
    const list = await openMenu()
    expect(linkNames(list)).toEqual(['Accueil', 'Formations', 'Messages', 'Notifications', 'Profil', 'Gestion'])
    expect(within(list).getByRole('link', { name: 'Gestion' })).toHaveAttribute('href', '/admin/gestion')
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
