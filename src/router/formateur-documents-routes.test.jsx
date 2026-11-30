import { render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { routes } from './router'
import { ThemeProvider } from '../context/ThemeProvider'
import { mockNoSession, mockSession } from '../test/session'
import { mockDocumentApi } from '../test/documents'
import { mockFormationList } from '../test/formations'
import { mockNotificationApi } from '../test/notifications'

// « Mes documents » du formateur (NOTES-08, K1) : `/mes-documents` est réservée au rôle ADMIN.
beforeEach(() => {
  mockNotificationApi()
})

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

describe('route « Mes documents »', () => {
  it('un visiteur est renvoyé vers la connexion', async () => {
    mockNoSession()
    const router = renderApp('/mes-documents')
    expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })

  it.each(['SUPER_ADMIN', 'STAGIAIRE'])('un %s est refusé', async (role) => {
    mockSession(role)
    renderApp('/mes-documents')
    expect(await screen.findByRole('heading', { name: 'Accès refusé' })).toBeInTheDocument()
  })

  it('le formateur y accède', async () => {
    mockSession('ADMIN')
    mockDocumentApi([])
    mockFormationList([])
    renderApp('/mes-documents')
    expect(await screen.findByRole('heading', { level: 1, name: 'Mes documents' })).toBeInTheDocument()
  })
})
