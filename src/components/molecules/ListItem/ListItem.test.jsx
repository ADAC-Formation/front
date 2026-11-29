import { screen, within } from '@testing-library/react'
import { CalendarDays } from 'lucide-react'
import { cssSheets, rulesOf, stripComments } from '../../../test/css-sheets'
import { renderWithProviders } from '../../../test/render'
import ListItem from './ListItem'

const details = [{ icon: CalendarDays, value: 'du 10 mars 2026 au 12 mars 2026' }]

// La ligne est un `li` (D70) : on la rend dans une liste.
const renderItem = (props) =>
  renderWithProviders(
    <ul>
      <ListItem details={details} {...props} />
    </ul>,
  )

const sheet = () => stripComments(cssSheets['src/components/molecules/ListItem/ListItem.module.css'])
const ruleBodies = (selectorPattern) =>
  rulesOf(sheet())
    .filter(({ selector }) => selectorPattern.test(selector.trim()))
    .map(({ body }) => body)
    .join('\n')

describe('ListItem', () => {
  it('affiche la catégorie, le titre et les détails dans une ligne de liste', () => {
    renderItem({ title: 'Premiers secours', category: 'Secourisme', categoryColor: '#D62828', to: '/formations/1' })
    const row = screen.getByRole('listitem')
    expect(row).toHaveTextContent('Secourisme')
    expect(row).toHaveTextContent('du 10 mars 2026 au 12 mars 2026')
  })

  // D70 : le lecteur d'écran n'entend que le titre (avant : toute la carte) ; le lien reste le seul arrêt.
  it('porte le lien sur le seul titre, en h3 sous le titre de la carte', () => {
    renderItem({ title: 'Premiers secours', category: 'Secourisme', categoryColor: '#D62828', to: '/formations/1' })
    const link = screen.getByRole('link')
    expect(link).toHaveAccessibleName('Premiers secours')
    expect(link).toHaveAttribute('href', '/formations/1')
    expect(screen.getByRole('heading', { level: 3, name: 'Premiers secours' })).toContainElement(link)
  })

  it('étend le lien à toute la ligne', () => {
    expect(ruleBodies(/^\.item$/)).toMatch(/position:\s*relative/)
    const stretched = ruleBodies(/^\.link::after$/)
    expect(stretched).toMatch(/position:\s*absolute/)
    expect(stretched).toMatch(/inset:\s*0/)
  })

  // D70 : le rond noir à flèche, en absolu, recouvrait le titre sur téléphone.
  it('montre un chevron décoratif dans le flux, sans rond noir', () => {
    renderItem({ title: 'Premiers secours', to: '/formations/1' })
    const chevron = within(screen.getByRole('listitem')).getByTestId('list-chevron')
    expect(chevron).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByText('→')).not.toBeInTheDocument()
    expect(ruleBodies(/^\.chevron$/)).not.toMatch(/position:\s*absolute/)
    expect(sheet()).not.toMatch(/\.arrow\b/)
  })

  // Passage manuel (D70) : sous 800 px, la ligne passe en `align-items: flex-start` et la barre vide
  // tombait à 0 px de haut : la couleur de catégorie disparaissait sur téléphone.
  it('garde la barre de catégorie sur toute la hauteur de la ligne, même sur téléphone', () => {
    expect(ruleBodies(/^\.categoryBar$/)).toMatch(/align-self:\s*stretch/)
  })

  it('assombrit le chevron au survol et au focus clavier, et ne le bouge que sans « réduire les animations »', () => {
    expect(ruleBodies(/^\.chevron$/)).toMatch(/color:\s*var\(--muted-foreground\)/)
    const active = rulesOf(sheet()).find(
      ({ selector }) => selector.includes('.item:hover .chevron') && selector.includes('.item:has(.link:focus-visible) .chevron'),
    )
    expect(active?.body).toMatch(/color:\s*var\(--foreground\)/)
    expect(active?.body).not.toMatch(/transform/)
    expect(sheet()).toMatch(/@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{[^@]*\.chevron[^}]*transform:\s*translateX\(2px\)/)
  })

  // NOTES-34 (A2) : la couleur choisie pour la catégorie n'est plus celle du texte (jaune sur blanc : 1.7:1) ;
  // elle colore une pastille décorative, le nom reste dans la couleur du texte.
  it('met la couleur de catégorie reçue sur une pastille décorative, devant le nom', () => {
    renderItem({ title: 'Excel', category: 'Numérique', categoryColor: '#2A6F97', to: '/formations/2' })
    const label = screen.getByText('Numérique')
    expect(label.style.getPropertyValue('--category-color')).toBe('#2A6F97')
    const dot = label.querySelector('[aria-hidden="true"]')
    expect(dot).not.toBeNull()
    expect(dot).toHaveClass(/categoryDot/)
  })

  it('écrit le nom de la catégorie dans la couleur du texte, jamais dans la couleur choisie', () => {
    const rules = rulesOf(sheet())
    const category = rules.find((r) => r.selector.trim() === '.category')
    expect(category.body).toMatch(/color\s*:\s*var\(--foreground\)/)
    expect(category.body).not.toMatch(/(^|[^-])color\s*:\s*var\(--category-color\)/)
    const dot = rules.find((r) => r.selector.trim() === '.categoryDot')
    expect(dot?.body).toMatch(/background-color\s*:\s*var\(--category-color\)/)
  })

  it("affiche un badge de statut en texte quand il est fourni", () => {
    renderItem({ title: 'Ancienne', category: 'Autre', categoryColor: '#6A994E', badge: 'Archivée', to: '/formations/3' })
    expect(screen.getByText('Archivée')).toBeInTheDocument()
  })

  it('ne rend ni catégorie ni badge quand ils sont absents', () => {
    renderItem({ title: 'Sans catégorie', to: '/formations/4' })
    expect(screen.queryByText('Archivée')).not.toBeInTheDocument()
  })
})
