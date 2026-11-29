import { paginate } from './pagination'

const range = (count) => Array.from({ length: count }, (_, index) => index + 1)

describe('paginate', () => {
  it('renvoie la page demandée et le nombre de pages', () => {
    expect(paginate(range(23), 1, 10)).toEqual({ items: range(10), page: 1, pageCount: 3 })
    expect(paginate(range(23), 3, 10)).toEqual({ items: [21, 22, 23], page: 3, pageCount: 3 })
  })

  it('compte une page pour une liste vide ou courte', () => {
    expect(paginate([], 1, 10)).toEqual({ items: [], page: 1, pageCount: 1 })
    expect(paginate(range(10), 1, 10)).toEqual({ items: range(10), page: 1, pageCount: 1 })
  })

  // F26 : si la liste rétrécit sous la page affichée, la dernière page s'affiche plutôt qu'une page vide.
  it('ramène la page entre 1 et le nombre de pages', () => {
    expect(paginate(range(12), 5, 10)).toEqual({ items: [11, 12], page: 2, pageCount: 2 })
    expect(paginate(range(12), 0, 10)).toEqual({ items: range(10), page: 1, pageCount: 2 })
  })
})
