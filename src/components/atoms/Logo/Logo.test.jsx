import { screen } from '@testing-library/react'
import { renderWithProviders } from '../../../test/render'
import Logo from './Logo'

const THEME_KEY = 'app-theme-preferences'

describe('Logo', () => {
  afterEach(() => localStorage.removeItem(THEME_KEY))

  it('affiche le logo clair en thème clair', () => {
    renderWithProviders(<Logo />)
    const logo = screen.getByRole('img', { name: 'ADAC Formation' })
    expect(logo.getAttribute('src')).toMatch(/Logo-Blanc/)
    expect(logo.className).not.toMatch(/dark/)
  })

  // D71 : l'image sombre, recadrée sur son halo, est plus grande ; sa classe la replace sur le dessin clair.
  it('affiche le logo sombre, avec sa classe de placement, en thème sombre', () => {
    localStorage.setItem(THEME_KEY, JSON.stringify({ isDark: true }))
    renderWithProviders(<Logo />)
    const logo = screen.getByRole('img', { name: 'ADAC Formation' })
    expect(logo.getAttribute('src')).toMatch(/Logo-Dark/)
    expect(logo.className).toMatch(/dark/)
  })
})
