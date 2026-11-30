import { Navigate, Outlet, useLocation } from 'react-router'
import { useCurrentUser } from '../hooks'
import SessionLoader from './SessionLoader'
import { safeRedirectPath } from '../redirect'

// Pages réservées aux visiteurs (connexion…) : un utilisateur connecté est renvoyé vers la page qu'il demandait
// avant la connexion (M10), sinon vers le tableau de bord.
const PublicOnly = () => {
  const { user, isLoading } = useCurrentUser()
  const location = useLocation()

  if (isLoading) return <SessionLoader />
  if (user) return <Navigate to={safeRedirectPath(location.state?.from)} replace />

  return <Outlet />
}

export default PublicOnly
