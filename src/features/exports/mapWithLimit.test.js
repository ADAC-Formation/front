import { describe, expect, it } from 'vitest'
import { mapWithLimit } from './mapWithLimit'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

describe('mapWithLimit (E4)', () => {
  it('rend les résultats dans l’ordre des éléments, même si les réponses arrivent dans le désordre', async () => {
    const result = await mapWithLimit([30, 5, 15, 0], 2, async (delay) => {
      await wait(delay)
      return delay * 10
    })
    expect(result).toEqual([300, 50, 150, 0])
  })

  it('n’a jamais plus de « limit » appels en cours', async () => {
    let running = 0
    let maxRunning = 0
    await mapWithLimit([...Array(10).keys()], 4, async (index) => {
      running += 1
      maxRunning = Math.max(maxRunning, running)
      await wait(index % 3)
      running -= 1
    })
    expect(maxRunning).toBe(4)
  })

  it('rejette dès qu’un appel échoue', async () => {
    const failure = new Error('500')
    await expect(
      mapWithLimit([1, 2, 3], 2, async (item) => {
        if (item === 2) throw failure
        return item
      }),
    ).rejects.toBe(failure)
  })

  it('rend une liste vide sans appel', async () => {
    await expect(mapWithLimit([], 4, () => Promise.reject(new Error('jamais')))).resolves.toEqual([])
  })
})
