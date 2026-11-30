import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import {
  activate,
  fetchCurrentUser,
  forgotPassword,
  login,
  logout,
  resendActivation,
  resetPassword,
} from './api'
import { safeRedirectPath } from './redirect'

// La session est une requête TanStack Query, pas un état parallèle : une seule source de vérité.
export const CURRENT_USER_KEY = ['auth', 'me']
const SESSION_STALE_TIME = 5 * 60 * 1000

const currentUserQuery = {
  queryKey: CURRENT_USER_KEY,
  queryFn: fetchCurrentUser,
  staleTime: SESSION_STALE_TIME,
}

// Lance GET /auth/me dès le démarrage, en parallèle du téléchargement de la page : les gardes
// trouvent ensuite la réponse dans le cache. Ne lève jamais d'erreur (un échec est repris par la garde).
export function prefetchSession(queryClient) {
  return queryClient.prefetchQuery(currentUserQuery)
}

export function useCurrentUser() {
  const { data, isLoading, isError, error, refetch } = useQuery(currentUserQuery)
  return { user: data ?? null, isLoading, isError, error, refetch }
}

// Termine la session : annule les requêtes en cours, supprime toute donnée mise en cache
// (pour qu'un utilisateur ne voie jamais celles du précédent) et passe l'utilisateur à null.
export function endSession(queryClient) {
  queryClient.cancelQueries()
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== CURRENT_USER_KEY[0] })
  queryClient.setQueryData(CURRENT_USER_KEY, null)
}

// Après la connexion : la page demandée avant (M10, transmise par RequireAuth), sinon l'accueil.
export function useLogin() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  return useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      queryClient.setQueryData(CURRENT_USER_KEY, user)
      navigate(safeRedirectPath(location.state?.from), { replace: true })
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: logout,
    // Succès ou échec (ex. 401 : session déjà expirée), l'utilisateur est déconnecté côté front.
    onSettled: () => {
      endSession(queryClient)
      navigate('/login', { replace: true })
    },
  })
}

// Succès → retour à la connexion avec un bandeau (transmis par la navigation, rien n'est stocké).
function useBackToLogin(mutationFn, notice) {
  const navigate = useNavigate()
  return useMutation({
    mutationFn,
    onSuccess: () => navigate('/login', { replace: true, state: { notice } }),
  })
}

export const useActivate = () => useBackToLogin(activate, 'activated')
export const useResetPassword = () => useBackToLogin(resetPassword, 'password-reset')
export const useResendActivation = () => useMutation({ mutationFn: resendActivation })
export const useForgotPassword = () => useMutation({ mutationFn: forgotPassword })
