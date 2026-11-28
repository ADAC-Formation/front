// RGAA 10.4 et 10.11 (audit du 2026-11-28) : à 320 px de large, ou texte à 200 %, la liste des formations
// défilait horizontalement : listes « Catégorie » et « Organiser par » larges comme leur plus longue option,
// dates des cartes sur une seule ligne.
import { describe, expect, it } from 'vitest'
import { cssSheets, rulesOf, stripComments } from './css-sheets'

const rules = (file) => rulesOf(stripComments(cssSheets[file]))

// Texte à 200 % sur grand écran : les règles « petit écran » (en px) ne s'appliquent pas ; la barre d'outils
// et les détails doivent donc passer à la ligne à toutes les largeurs (RGAA 10.4).
describe('Liste des formations, texte à 200 % (RGAA 10.4)', () => {
  it('la barre d’outils passe à la ligne au lieu de déborder', () => {
    const toolbar = rules('src/features/formations/pages/FormationPages.module.css').find((r) => r.selector.trim() === '.toolbar')
    expect(toolbar.body).toMatch(/flex-wrap\s*:\s*wrap/)
  })

  it('les détails des cartes passent à la ligne à toutes les largeurs', () => {
    const details = rules('src/components/molecules/ListItem/ListItem.module.css').find(
      (r) => r.selector.trim() === '.details' && /margin-top/.test(r.body),
    )
    expect(details.body).toMatch(/flex-wrap\s*:\s*wrap/)
  })
})

describe('Liste des formations à 320 px (RGAA 10.11)', () => {
  // En colonne, `flex-wrap: wrap` dimensionne chaque ligne à son contenu, pas à l'écran : les champs
  // s'élargissaient à 486 px sur un écran de 390 px (vu au passage visuel du menu principal).
  it('en colonne sur petit écran, la barre d’outils ne passe pas en mode « à la ligne »', () => {
    const css = stripComments(cssSheets['src/features/formations/pages/FormationPages.module.css'])
    const small = css.match(/@media\s*\(max-width:\s*639px\)\s*\{([\s\S]*?)\n\}/)?.[1] ?? ''
    const toolbar = small.match(/\.toolbar\s*\{([^}]*)\}/)?.[1]
    expect(toolbar).toMatch(/flex-direction\s*:\s*column/)
    expect(toolbar).toMatch(/flex-wrap\s*:\s*nowrap/)
  })

  it('les listes déroulantes de la barre d’outils peuvent rétrécir (min-width: 0)', () => {
    const select = rules('src/features/formations/pages/FormationPages.module.css').find(
      (r) => r.selector.trim() === '.sortContainer select' && /height/.test(r.body),
    )
    expect(select.body).toMatch(/min-width\s*:\s*0\s*;/)
  })

  it('les détails des cartes (dates, formateur…) passent à la ligne sur petit écran', () => {
    const css = stripComments(cssSheets['src/components/molecules/ListItem/ListItem.module.css'])
    const small = css.match(/@media\s*\(max-width:\s*\d+px\)\s*\{([\s\S]*?)\n\}/)?.[1] ?? ''
    const detail = small.match(/\.detail\s*\{([^}]*)\}/)?.[1]
    expect(detail).toMatch(/white-space\s*:\s*normal/)
  })
})
