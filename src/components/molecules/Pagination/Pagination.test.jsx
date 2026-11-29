import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { cssSheets, stripComments } from '../../../test/css-sheets'
import { renderWithProviders } from '../../../test/render'
import Pagination from './Pagination'

function renderPagination({ page = 1, pageCount = 3 } = {}) {
  const onPageChange = vi.fn()
  const view = renderWithProviders(<Pagination page={page} pageCount={pageCount} onPageChange={onPageChange} />)
  return { ...view, onPageChange }
}

const nav = () => screen.queryByRole('navigation', { name: 'Pagination' })

describe('Pagination', () => {
  it("n'affiche rien quand tout tient sur une page", () => {
    renderPagination({ pageCount: 1 })
    expect(nav()).not.toBeInTheDocument()
  })

  it('affiche la page courante sur le nombre de pages', () => {
    renderPagination({ page: 2, pageCount: 3 })
    expect(nav()).toHaveTextContent('Page 2 sur 3')
  })

  it('désactive « Précédent » à la première page et « Suivant » à la dernière', () => {
    const { unmount } = renderPagination({ page: 1, pageCount: 3 })
    expect(screen.getByRole('button', { name: 'Précédent' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Suivant' })).toBeEnabled()
    unmount()

    renderPagination({ page: 3, pageCount: 3 })
    expect(screen.getByRole('button', { name: 'Précédent' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Suivant' })).toBeDisabled()
  })

  it('demande la page voisine au clic', async () => {
    const { onPageChange } = renderPagination({ page: 2, pageCount: 3 })
    await userEvent.click(screen.getByRole('button', { name: 'Suivant' }))
    expect(onPageChange).toHaveBeenLastCalledWith(3)
    await userEvent.click(screen.getByRole('button', { name: 'Précédent' }))
    expect(onPageChange).toHaveBeenLastCalledWith(1)
  })

  it('ne présente aucune violation d’accessibilité', async () => {
    const { container } = renderPagination({ page: 2, pageCount: 3 })
    expect(await axe(container)).toHaveNoViolations()
  })

  // Passage manuel à 390 px : « Suivant » passait seul à la ligne. Sur une carte étroite, « Page X sur Y »
  // monte au-dessus des boutons, dans une requête de conteneur en rem (suit « Grand texte »).
  it('place « Page X sur Y » au-dessus des boutons seulement sur une carte étroite', () => {
    const css = stripComments(cssSheets['src/components/molecules/Pagination/Pagination.module.css'])
    expect(css).toMatch(/container-type:\s*inline-size/)
    const query = css.match(/@container\s*\(max-width:\s*[\d.]+rem\)\s*\{([\s\S]*)\}\s*$/)
    expect(query).not.toBeNull()
    expect(query[1]).toMatch(/\.status\s*\{[^}]*order:\s*-1[^}]*flex-basis:\s*100%/)
    expect(css.slice(0, css.indexOf('@container'))).not.toMatch(/[\s;{]order:/)
  })
})
