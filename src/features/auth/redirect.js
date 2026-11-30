// Page à rouvrir après la connexion (M10, decisions-emails.md) : le lien d'un e-mail mène à sa page même sans
// session. Seul un chemin du portail est accepté (un seul « / » en tête) : jamais de redirection ouverte vers un
// autre site (`//site`, `/\site`, URL complète), ni de retour sur /login.
const HOME = '/'

export function safeRedirectPath(from) {
  if (typeof from !== 'string' || !from.startsWith('/')) return HOME
  if (from.startsWith('//') || from.startsWith('/\\')) return HOME
  if (/^\/login(?:[?#/]|$)/.test(from)) return HOME
  return from
}
