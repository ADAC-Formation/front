import { screen, within } from '@testing-library/react'
import { cssSheets, rulesOf, stripComments } from '../../../test/css-sheets'
import { renderWithProviders } from '../../../test/render'
import AccountRow from './AccountRow'

const ACCOUNT = { id: 20, prenom: 'Léa', nom: 'Petit', email: 'lea@adac.test', isActive: true, activated: true }

const renderRow = (props = {}) =>
  renderWithProviders(
    <ul>
      <AccountRow account={ACCOUNT} to="/admin/stagiaires/20" {...props} />
    </ul>,
  )

const sheet = () => stripComments(cssSheets['src/features/accounts/components/AccountRow.module.css'])

// D70 : même ligne que les formations, chevron discret à droite.
describe('AccountRow', () => {
  it('porte le lien sur le seul nom', () => {
    renderRow()
    expect(screen.getByRole('link')).toHaveAccessibleName('Léa Petit')
  })

  it('montre un chevron décoratif en dernier, après les actions', () => {
    renderRow({ actions: <button type="button">Suspendre</button> })
    const row = screen.getByRole('listitem')
    const chevron = within(row).getByTestId('list-chevron')
    expect(chevron).toHaveAttribute('aria-hidden', 'true')
    expect(row.lastElementChild).toBe(chevron)
  })

  it('assombrit le chevron au survol et au focus clavier, et ne le bouge que sans « réduire les animations »', () => {
    const css = sheet()
    const rest = rulesOf(css).find(({ selector }) => selector.trim() === '.chevron')
    expect(rest?.body).toMatch(/color:\s*var\(--muted-foreground\)/)
    expect(rest?.body).not.toMatch(/position:\s*absolute/)
    const active = rulesOf(css).find(
      ({ selector }) => selector.includes('.row:hover .chevron') && selector.includes('.row:has(.link:focus-visible) .chevron'),
    )
    expect(active?.body).toMatch(/color:\s*var\(--foreground\)/)
    expect(css).toMatch(/@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{[^@]*\.chevron[^}]*transform:\s*translateX\(2px\)/)
  })

  // Sur téléphone, les actions passent sous la ligne ; le chevron reste à droite du nom.
  it('garde le chevron sur la première ligne quand les actions passent dessous', () => {
    const narrow = sheet().match(/@media\s*\(max-width:\s*639px\)\s*\{([\s\S]*?)\n\}/)
    expect(narrow?.[1]).toMatch(/\.actions\s*\{[^}]*order:\s*1/)
  })
})
