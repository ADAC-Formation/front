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

const Aside = () => (
  <section aria-labelledby="bienvenue">
    <h2 id="bienvenue">Bienvenue</h2>
  </section>
)

// D72 (NOTES-14) : gabarit des pages publiques (connexion, activation, mot de passe oublié, réinitialisation).
describe('AuthShell', () => {
  it('met le contenu dans une carte', () => {
    renderWithProviders(
      <AuthShell>
        <h1>Connexion</h1>
      </AuthShell>,
    )
    expect(screen.getByTestId('auth-card')).toContainElement(screen.getByRole('heading', { level: 1 }))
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

  // Le h1 de la carte doit précéder le h2 du panneau (ordre des titres) ; le panneau passe à gauche en CSS.
  it('place le panneau facultatif après la carte dans le document', () => {
    renderWithProviders(
      <AuthShell aside={<Aside />}>
        <h1>Connexion</h1>
      </AuthShell>,
    )
    const card = screen.getByTestId('auth-card')
    const aside = screen.getByRole('region', { name: 'Bienvenue' })
    expect(card.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('ne présente aucune violation d’accessibilité', async () => {
    const { container } = renderWithProviders(
      <main>
        <AuthShell aside={<Aside />}>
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

    // Deux colonnes seulement quand la place le permet, en rem : avec « Grand texte », la page reste en une colonne.
    it('passe en deux colonnes dans une requête de conteneur en rem, panneau à gauche', () => {
      expect(bodyOf('.shell')).toMatch(/container-type:\s*inline-size/)
      const query = sheet().match(/@container\s*\(min-width:\s*[\d.]+rem\)\s*\{([\s\S]*?)\n\}/)
      expect(query).not.toBeNull()
      expect(query[1]).toMatch(/\.layout\s*\{[^}]*flex-direction:\s*row/)
      expect(query[1]).toMatch(/\.aside\s*\{[^}]*order:\s*-1/)
    })
  })
})
