import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { EXPORT_ERROR, useExcelExport } from './useExcelExport'

// Promesse réglable à la main, pour observer l'état pendant la préparation.
function deferred() {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('useExcelExport', () => {
  it('est occupé pendant la préparation, puis libre et sans erreur', async () => {
    const pending = deferred()
    const { result } = renderHook(() => useExcelExport(() => pending.promise))
    expect(result.current.isBusy).toBe(false)

    act(() => {
      result.current.start()
    })
    expect(result.current.isBusy).toBe(true)

    await act(async () => pending.resolve())
    expect(result.current.isBusy).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('affiche le message d’erreur fixe quand la préparation échoue, puis l’efface au nouvel essai', async () => {
    const run = vi.fn().mockRejectedValueOnce(new Error('500')).mockResolvedValueOnce(undefined)
    const { result } = renderHook(() => useExcelExport(run))

    await act(async () => result.current.start())
    expect(result.current.error).toBe(EXPORT_ERROR)
    expect(EXPORT_ERROR).toBe('Le fichier n’a pas pu être préparé. Réessayez.')
    expect(result.current.isBusy).toBe(false)

    await act(async () => result.current.start())
    expect(result.current.error).toBeNull()
  })

  it('ne relance pas la préparation tant qu’elle est en cours', async () => {
    const pending = deferred()
    const run = vi.fn(() => pending.promise)
    const { result } = renderHook(() => useExcelExport(run))

    act(() => {
      result.current.start()
      result.current.start()
    })
    expect(run).toHaveBeenCalledTimes(1)
    await act(async () => pending.resolve())
  })
})
