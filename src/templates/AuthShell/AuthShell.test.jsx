import { screen } from '@testing-library/react'
import { axe } from 'jest-axe'
import { cssSheets, rulesOf, stripComments } from '../../test/css-sheets'
import { renderWithProviders } from '../../test/render'
import { AuthShell } from './AuthShell'

const sheet = () => stripComments(cssSheets['src/templates/AuthShell/AuthShell.module.css'])
const bodyOf = (selector) =>
  rulesOf(sheet())
    .filter((rule) => rule.selector.trim() === selector)
    .map(({ body }) => body)
    .join('\n')

// D72 (NOTES-14, option C) : gabarit des pages publiques (connexion, activation, mot de passe oublié,
// réinitialisation) : le contenu tel quel, des formes décoratives derrière.
describe('AuthShell', () => {
  it('rend le contenu tel quel, sans carte', () => {
    renderWithProviders(
      <AuthShell>
        <h1>Connexion</h1>
      </AuthShell>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Connexion' })).toBeInTheDocument()
    expect(screen.queryByTestId('auth-card')).not.toBeInTheDocument()
  })

  it('dessine des formes décoratives, masquées aux lecteurs d’écran', () => {
    renderWithProviders(
      <AuthShell>
        <h1>Connexion</h1>
      </AuthShell>,
    )
    const shapes = screen.getByTestId('auth-shapes')
    expect(shapes).toHaveAttribute('aria-hidden', 'true')
    expect(shapes.children.length).toBeGreaterThan(0)
  })

  it('ne présente aucune violation d’accessibilité', async () => {
    const { container } = renderWithProviders(
      <main>
        <AuthShell>
          <h1>Connexion</h1>
        </AuthShell>
      </main>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  describe('feuille de style', () => {
    it('les formes restent derrière le contenu, fixes, sans capter les clics', () => {
      expect(bodyOf('.shapes')).toMatch(/position:\s*fixed/)
      expect(bodyOf('.shapes')).toMatch(/pointer-events:\s*none/)
      expect(bodyOf('.shapes')).toMatch(/z-index:\s*-1/)
      expect(bodyOf('.shell')).toMatch(/isolation:\s*isolate/)
    })

    it('les formes sont plus discrètes en mode sombre et absentes en contraste élevé', () => {
      expect(sheet()).toMatch(/:global\(\.dark\)\s+\.shapes\s*\{[^}]*opacity/)
      expect(sheet()).toMatch(/:global\(\.high-contrast\)\s+\.shapes\s*\{[^}]*display:\s*none/)
    })

    it('ne garde rien de la variante à deux cartes (carte, panneau, colonnes)', () => {
      expect(sheet()).not.toMatch(/\.(card|aside|layout)\b/)
      expect(sheet()).not.toMatch(/@container/)
    })
  })
})
