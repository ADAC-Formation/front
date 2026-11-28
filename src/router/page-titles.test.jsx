// RGAA 8.6 (audit du 2026-11-28) : chaque page a un titre propre, « <page> – ADAC Formations ».
import { render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { routes } from './router'
import { ThemeProvider } from '../context/ThemeProvider'
import { mockNoSession } from '../test/session'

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

// Toutes les routes de page (avec `path` ou `index`), sauf la racine qui porte le gabarit.
const pageRoutes = (list, parent = '') =>
  list.flatMap((route) => {
    const here = route.path ? `${parent}/${route.path}`.replace('//', '/') : parent
    const self = (route.path && route.path !== '/') || route.index ? [{ path: route.index ? `${here}/ (index)` : here, route }] : []
    return [...self, ...pageRoutes(route.children ?? [], here)]
  })

describe('Titre de chaque page (RGAA 8.6)', () => {
  it('chaque route de page déclare un titre propre', () => {
    const missing = pageRoutes(routes).filter(({ route }) => !route.handle?.title).map(({ path }) => path)
    expect(missing).toEqual([])
  })

  it('aucun titre n’est donné à deux pages qui ne font pas la même chose', () => {
    const titles = pageRoutes(routes).map(({ route }) => route.handle?.title)
    const repeated = titles.filter((title, index) => titles.indexOf(title) !== index)
    expect(repeated).toEqual([])
  })

  it('le titre du navigateur suit la page affichée', async () => {
    mockNoSession()
    const router = renderApp('/login')
    await screen.findByRole('heading', { name: 'Connexion' })
    expect(document.title).toBe('Connexion – ADAC Formations')
    await router.navigate('/mentions-legales')
    await screen.findByRole('heading', { level: 1, name: 'Mentions légales et confidentialité' })
    expect(document.title).toBe('Mentions légales et confidentialité – ADAC Formations')
  })

  it('une adresse inconnue a le titre « Page introuvable »', async () => {
    mockNoSession()
    renderApp('/cette-page-n-existe-pas')
    await screen.findByRole('heading', { level: 1, name: 'Page introuvable' })
    expect(document.title).toBe('Page introuvable – ADAC Formations')
  })
})
