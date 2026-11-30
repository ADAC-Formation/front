import { safeRedirectPath } from './redirect'

// M10 (decisions-emails.md) : après la connexion, retour à la page demandée, jamais hors du portail.
describe('safeRedirectPath', () => {
  it.each([
    ['/formations/12', '/formations/12'],
    ['/messages/3?archived=1', '/messages/3?archived=1'],
    ['/formations/12#documents', '/formations/12#documents'],
  ])('garde le chemin interne %s', (from, expected) => {
    expect(safeRedirectPath(from)).toBe(expected)
  })

  it.each([
    [undefined],
    [null],
    [''],
    [42],
    ['formations/12'],
    ['//evil.example'],
    ['/\\evil.example'],
    ['https://evil.example/formations'],
    ['javascript:alert(1)'],
    ['/login'],
    ['/login?x=1'],
  ])('renvoie vers l’accueil pour %s', (from) => {
    expect(safeRedirectPath(from)).toBe('/')
  })
})
