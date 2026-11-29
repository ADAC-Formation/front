import { existsSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cssSheets, jsxSources, rulesOf, stripComments } from './css-sheets'

// Garde-fous de la mise en page mobile (D61). jsdom n'applique pas le CSS : ces tests lisent les feuilles de style ;
// la géométrie réelle est vérifiée par le passage scripté consigné dans D61.
const sheet = (file) => stripComments(cssSheets[file])
const rulesIn = (file) => rulesOf(sheet(file))
const labelRules = (file) => rulesIn(file).filter(({ selector }) => /\.label\b/.test(selector))

describe('bouton de session (LoginButton)', () => {
  const file = 'src/components/atoms/LoginButton/LoginButton.module.css'

  it('ne supprime jamais le libellé avec display: none', () => {
    for (const { body } of labelRules(file)) expect(body).not.toMatch(/display:\s*none/)
  })

  it('masque le libellé « lecteur d’écran seulement » : absolu, 1 px, clip-path', () => {
    const hidden = labelRules(file).find(({ body }) => /position:\s*absolute/.test(body))
    expect(hidden, 'règle .label de masquage visuel').toBeDefined()
    expect(hidden.body).toMatch(/width:\s*1px/)
    expect(hidden.body).toMatch(/height:\s*1px/)
    expect(hidden.body).toMatch(/clip-path:/)
  })

  // NOTES-31 (D67) : l'icône seule, le libellé se déplie au survol et au focus clavier, quelle que soit la largeur.
  it('déplie le libellé au survol et au focus clavier, sans seuil de largeur', () => {
    const css = sheet(file)
    expect(css).toMatch(/\.button:hover\s+\.label[^{]*\{[^}]*position:\s*static/)
    expect(css).toMatch(/\.button:focus-visible\s+\.label[^{]*\{[^}]*position:\s*static/)
    expect(css).not.toMatch(/min-width:\s*1150px/)
  })

  // Mesuré (D67) : à 390 px le libellé déplié sortait de l'écran ; dès 640 px il tient, sans toucher le logo
  // (rangée sans nom ni bouton de retour). Le survol seulement sur un appareil qui sait survoler.
  it('ne déplie le libellé qu’à partir de 640 px, et au survol seulement sur un appareil qui survole', () => {
    const css = sheet(file)
    const outsideMedia = css.replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
    expect(outsideMedia).not.toMatch(/\.button:(hover|focus-visible)\s+\.label/)
    expect(css).toMatch(/@media\s*\(min-width:\s*640px\)\s*\{[^@]*\.button:focus-visible\s+\.label/)
    expect(css).toMatch(/@media\s*\(min-width:\s*640px\)\s*and\s*\(hover:\s*hover\)\s*\{[^@]*\.button:hover\s+\.label/)
  })
})

// Dimensions d'une image WebP à canal alpha (en-tête VP8X : largeur - 1 et hauteur - 1 sur 3 octets).
function webpSize(file) {
  const bytes = readFileSync(file)
  if (bytes.toString('ascii', 12, 16) !== 'VP8X') throw new Error(`${file} : en-tête VP8X attendu`)
  return { width: 1 + bytes.readUIntLE(24, 3), height: 1 + bytes.readUIntLE(27, 3) }
}

const LIGHT_LOGO = 'src/assets/Logo/Logo-Blanc.webp'
const DARK_LOGO = 'src/assets/Logo/Logo-Dark.webp'
const logoSheet = () => sheet('src/components/atoms/Logo/Logo.module.css')
const logoRule = (selector) => rulesOf(logoSheet()).find((rule) => rule.selector.trim() === selector)?.body ?? ''

// D71 (NOTES-01) : les images sont recadrées sur le dessin ; la taille du logo est celle du dessin,
// et le dégagement sous lui (--page-top) se calcule à partir d'elle.
describe('logo recadré (D71)', () => {
  it('le logo clair est recadré sur son dessin (plus de marges transparentes)', () => {
    expect(webpSize(LIGHT_LOGO)).toEqual({ width: 699, height: 375 })
  })

  it('le logo sombre est recadré sur son halo, sans le couper', () => {
    expect(webpSize(DARK_LOGO)).toEqual({ width: 1105, height: 758 })
  })

  it('reste léger (D63)', () => {
    expect(statSync(LIGHT_LOGO).size).toBeLessThan(30 * 1024)
    expect(statSync(DARK_LOGO).size).toBeLessThan(60 * 1024)
    expect(existsSync('src/assets/Logo/Logo-Dark.png')).toBe(false)
    expect(existsSync('src/assets/Logo/Logo-Blanc.png')).toBe(false)
    const jsx = jsxSources['src/components/atoms/Logo/Logo.jsx']
    expect(jsx).toMatch(/Logo-Blanc\.webp/)
    expect(jsx).toMatch(/Logo-Dark\.webp/)
  })
})

describe('taille et place du logo', () => {
  // Le dessin source ne fait que 699 px de large : au-delà d'environ 350 px, il est agrandi sur un écran
  // haute densité. 480 px est le compromis choisi avec Manon en attendant le fichier vectoriel (questions ADAC, H1).
  it('index.css fixe la largeur du dessin, en px (une image ne suit pas « Grand texte »), 480 px au plus', () => {
    const width = sheet('src/index.css').match(/--logo-width:\s*clamp\((\d+)px,\s*[\d.]+vw,\s*(\d+)px\)/)
    expect(width).not.toBeNull()
    expect(Number(width[2])).toBeLessThanOrEqual(480)
  })

  it('le logo prend cette largeur et se place à --logo-top', () => {
    expect(logoRule('.logo')).toMatch(/width:\s*var\(--logo-width\)/)
    expect(logoRule('.logo')).toMatch(/top:\s*var\(--logo-top\)/)
  })

  // Passage manuel (D71) : recadré, le logo commence en haut de page ; entre 768 et 1023 px, avec
  // « Grand texte », il touchait l'icône de déconnexion. Sous 1024 px (icônes sans bulle), il passe dessous.
  it('sous 1024 px, il passe sous la rangée d’icônes de l’en-tête (D61)', () => {
    expect(sheet('src/index.css')).toMatch(/--header-row:\s*[\d.]+rem/)
    expect(sheet('src/index.css')).toMatch(
      /@media\s*\(max-width:\s*1023px\)\s*\{\s*:root\s*\{[^}]*--logo-top:\s*var\(--header-row\)/,
    )
  })

  it('le dégagement sous le logo (--page-top) suit la hauteur réelle du dessin', () => {
    const { width, height } = webpSize(LIGHT_LOGO)
    const ratio = new RegExp(
      `--page-top:\\s*calc\\(var\\(--logo-top\\)\\s*\\+\\s*var\\(--logo-width\\)\\s*\\*\\s*${height}\\s*/\\s*${width}\\s*\\+\\s*[\\d.]+rem\\)`,
    )
    const pageTops = sheet('src/index.css').match(/--page-top:[^;]*;/g)
    expect(pageTops.length).toBeGreaterThan(0)
    for (const pageTop of pageTops) expect(pageTop).toMatch(ratio)
  })

  it('le logo sombre, plus grand à cause du halo, place son dessin au même endroit que le clair', () => {
    const light = webpSize(LIGHT_LOGO)
    const dark = webpSize(DARK_LOGO)
    const body = logoRule('.dark')
    expect(body).toMatch(new RegExp(`width:\\s*calc\\(var\\(--logo-width\\)\\s*\\*\\s*${dark.width}\\s*/\\s*${light.width}\\)`))
    expect(body).toMatch(/top:\s*calc\(var\(--logo-top\)\s*-\s*var\(--logo-width\)\s*\*\s*193\s*\/\s*699\)/)
    expect(body).toMatch(/transform:\s*translateX\(calc\(-50%\s*\+\s*var\(--logo-width\)\s*\*\s*13\s*\/\s*699\)\)/)
  })
})

describe('logo décoratif', () => {
  it('ne capte pas les clics : le halo du logo sombre dépasse sur le contenu', () => {
    expect(logoRule('.logo')).toMatch(/pointer-events:\s*none/)
  })
})

describe('tuiles du menu Gestion', () => {
  const tiles = 'src/components/molecules/ManagementTiles/ManagementTiles.module.css'
  const menu = 'src/components/Pages/ManagementMenu/ManagementMenu.module.css'
  const before = (css, marker) => css.slice(0, css.indexOf(marker) === -1 ? css.length : css.indexOf(marker))

  it('la grille à trois colonnes n’existe que dans une requête @container en rem', () => {
    const css = sheet(menu)
    expect(css).toMatch(/@container\s*\(min-width:\s*[\d.]+rem\)/)
    expect(before(css, '@container')).not.toMatch(/repeat\(3/)
    expect(css).toMatch(/container-type:\s*inline-size/)
  })

  it('le recouvrement au survol n’existe que sous @media (hover: hover)', () => {
    const css = sheet(tiles)
    expect(css).toMatch(/@media\s*\(hover:\s*hover\)/)
    const base = before(css, '@media (hover: hover)')
    expect(base).not.toMatch(/\.tile:hover/)
    expect(base).not.toMatch(/::after/)
    expect(base).not.toMatch(/opacity:\s*0\s*;/)
  })

  it('le focus clavier révèle les actions (:focus-within)', () => {
    expect(sheet(tiles)).toMatch(/\.tile:focus-within/)
  })

  it('le titre peut passer à la ligne plutôt qu’être coupé', () => {
    expect(sheet(tiles)).toMatch(/overflow-wrap:\s*anywhere/)
  })
})

describe('tuiles du tableau de bord (TileGroup)', () => {
  const file = 'src/components/molecules/TileGroup/TileGroup.module.css'

  it('n’impose plus width: 60 % et déclare un conteneur de requête', () => {
    const css = sheet(file)
    expect(css).not.toMatch(/width:\s*60%/)
    expect(css).toMatch(/container-type:\s*inline-size/)
  })

  it('la grille 2fr 1fr n’existe que dans une requête @container en rem', () => {
    const css = sheet(file)
    expect(css).toMatch(/@container\s*\(min-width:\s*[\d.]+rem\)\s*\{[^@]*2fr 1fr/)
    const base = css.slice(0, css.indexOf('@container'))
    expect(base).not.toMatch(/2fr 1fr/)
  })
})

describe('grands écrans : l’espace est mieux occupé (D62)', () => {
  it('le groupe de tuiles de l’accueil fait jusqu’à 60 rem', () => {
    expect(sheet('src/components/molecules/TileGroup/TileGroup.module.css')).toMatch(/width:\s*min\(100%,\s*60rem\)/)
  })

  it('la grille de Gestion prend toute la largeur du gabarit et le titre ne flotte plus au milieu', () => {
    const css = sheet('src/components/Pages/ManagementMenu/ManagementMenu.module.css')
    const host = rulesOf(css).find(({ selector }) => /\.gridHost/.test(selector))
    expect(host.body).toMatch(/width:\s*100%/)
    const page = rulesOf(css).find(({ selector }) => /^\s*\.gestionPage\s*$/.test(selector))
    expect(page.body).toMatch(/justify-content:\s*flex-start/)
  })
})

describe('messagerie : deux volets (H6)', () => {
  const page = 'src/features/messagerie/pages/MessagesPage.module.css'

  it('les deux volets n’existent que dans une requête @container en rem (ils suivent « Grand texte »)', () => {
    const css = sheet(page)
    expect(css).toMatch(/container-type:\s*inline-size/)
    expect(css).toMatch(/@container\s*\(min-width:\s*[\d.]+rem\)/)
    expect(css).not.toMatch(/@media\s*\(\s*(min|max)-width/)
    const base = css.slice(0, css.indexOf('@container'))
    expect(base).not.toMatch(/grid-template-columns:\s*minmax\(16rem/)
  })

  it('étroit : un seul volet à la fois, selon l’adresse', () => {
    const css = sheet(page)
    const base = css.slice(0, css.indexOf('@container'))
    expect(base).toMatch(/data-view='list'\]\s*\.threadPane/)
    expect(base).toMatch(/data-view='thread'\]\s*\.listPane/)
  })

  it('l’en-tête (titre + boutons « Nouvelle conversation » et « Message groupé ») passe à la ligne sur écran étroit', () => {
    const css = sheet(page)
    expect(css).toMatch(/\.header\s*\{[^}]*flex-wrap:\s*wrap/)
    expect(css).toMatch(/\.actions\s*\{[^}]*flex-wrap:\s*wrap/)
  })

  it('le bouton « Retour » n’est masqué que lorsque les deux volets sont visibles', () => {
    const css = sheet(page)
    const base = css.slice(0, css.indexOf('@container'))
    expect(base).not.toMatch(/\.backSlot\s*\{[^}]*display:\s*none/)
    expect(css.slice(css.indexOf('@container'))).toMatch(/\.backSlot\s*\{[^}]*display:\s*none/)
  })
})

describe('pastille « non lus » de la tuile Messages', () => {
  const badge = () =>
    rulesOf(stripComments(cssSheets['src/components/atoms/Tile/Tile.module.css'])).find(({ selector }) =>
      /\.badge\b/.test(selector),
    ).body

  it('n\'utilise pas la police de titre (chiffres peu lisibles) mais la police de texte', () => {
    expect(badge()).toMatch(/font-family:\s*var\(--font-sans\)/)
    expect(badge()).not.toMatch(/--font-display/)
  })

  it('aligne les chiffres (tabulaires) et reste lisible en gras', () => {
    expect(badge()).toMatch(/font-variant-numeric:\s*tabular-nums/)
    expect(badge()).toMatch(/font-weight:\s*(700|800)/)
  })
})

describe('panneau de notifications (cloche)', () => {
  const file = 'src/features/notifications/components/NotificationPanel.module.css'

  it('ne dépasse jamais la fenêtre : largeur plafonnée par 100vw, taille en rem', () => {
    const panel = rulesIn(file).find(({ selector }) => selector.trim() === '.panel')
    expect(panel.body).toMatch(/width:\s*min\(\s*[\d.]+rem,\s*calc\(100vw\s*-\s*2rem\)\s*\)/)
    expect(sheet(file)).not.toMatch(/(?<![-\w])width:\s*\d+px/)
  })

  it('se cale sur la fenêtre (position fixe, marges égales) sous 640 px', () => {
    expect(sheet(file)).toMatch(
      /@media\s*\(max-width:\s*639px\)\s*\{[^@]*\.panel[^{]*\{[^}]*position:\s*fixed[^}]*left:\s*1rem[^}]*right:\s*1rem|@media\s*\(max-width:\s*639px\)\s*\{[^@]*\.panel[^{]*\{[^}]*position:\s*fixed[^}]*right:\s*1rem[^}]*left:\s*1rem/,
    )
  })
})
