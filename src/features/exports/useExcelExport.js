import { useRef, useState } from 'react'

export const EXPORT_ERROR = 'Le fichier n’a pas pu être préparé. Réessayez.'

// État d'un export Excel (E4) : `start` lance `run` une fois à la fois ; `isBusy` pendant la préparation ;
// `error` porte le message fixe en cas d'échec, effacé au nouvel essai. La page place le bouton et le message.
export function useExcelExport(run) {
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState(null)
  const running = useRef(false)

  const start = async () => {
    if (running.current) return
    running.current = true
    setIsBusy(true)
    setError(null)
    try {
      await run()
    } catch {
      setError(EXPORT_ERROR)
    } finally {
      running.current = false
      setIsBusy(false)
    }
  }

  return { start, isBusy, error }
}
