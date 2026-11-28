// RGAA 12.7 (audit du 2026-11-28) : un lien d'évitement « Aller au contenu », premier élément atteint au clavier.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { routes } from '../router/router'
import { ThemeProvider } from '../context/ThemeProvider'
import { mockNoSession, mockSession } from '../test/session'
import { mockNotificationApi } from '../test/notifications'
import { cssSheets, rulesOf, stripComments } from '../test/css-sheets'

function renderApp(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>,
  )
  return router
}

describe('Lien d’évitement (RGAA 12.7)', () => {
  it('est le premier élément atteint au clavier et mène au contenu principal', async () => {
    mockNoSession()
    const router = renderApp('/mentions-legales')
    await screen.findByRole('heading', { level: 1, name: 'Mentions légales et confidentialité' })
    await userEvent.tab()
    const skip = screen.getByRole('link', { name: 'Aller au contenu' })
    expect(skip).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const main = screen.getByRole('main')
    expect(main).toHaveFocus()
    expect(main).toHaveAttribute('tabindex', '-1')
    // Le focus change sans changer d'adresse (pas de « #contenu » dans l'URL du routeur).
    expect(router.state.location.pathname).toBe('/mentions-legales')
    expect(router.state.location.hash).toBe('')
  })

  it('connecté : le menu principal suit le lien d’évitement, avant l’en-tête (RGAA 12.1, 12.8)', async () => {
    mockSession('STAGIAIRE')
    mockNotificationApi()
    renderApp('/mentions-legales')
    await screen.findByRole('navigation', { name: 'Menu principal' })
    await userEvent.tab()
    expect(screen.getByRole('link', { name: 'Aller au contenu' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveFocus()
    await userEvent.tab()
    expect(document.activeElement.closest('header')).not.toBeNull()
  })

  it('reste hors de l’écran tant qu’il n’a pas le focus, et apparaît au focus', () => {
    const rules = rulesOf(stripComments(cssSheets['src/Layout/Layout.module.css']))
    const hidden = rules.find((r) => r.selector.trim() === '.skipLink')
    const shown = rules.find((r) => /\.skipLink:focus/.test(r.selector))
    expect(hidden?.body).toMatch(/transform\s*:\s*translateY\(-\d/)
    expect(shown?.body).toMatch(/transform\s*:\s*none/)
  })
})
