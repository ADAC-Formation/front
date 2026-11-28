import { useEffect } from 'react'
import { useMatches } from 'react-router'

export const SITE_NAME = 'ADAC Formations'

// Titre du navigateur « <titre> – ADAC Formations » (RGAA 8.6). Sans argument : le titre de la route la plus
// profonde qui en déclare un (`handle.title`, router.jsx) ; avec un argument (écran d'erreur) : celui-ci.
export function usePageTitle(explicitTitle) {
  const matches = useMatches()
  const routeTitle = [...matches].reverse().find((match) => match.handle?.title)?.handle.title
  const title = explicitTitle ?? routeTitle

  useEffect(() => {
    document.title = title ? `${title} – ${SITE_NAME}` : SITE_NAME
  }, [title])
}
