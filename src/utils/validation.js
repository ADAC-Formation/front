// Validateurs purs (D13). Chaque fonction renvoie `null` si la valeur est valide,
// sinon le message d'erreur en français. Le back reste l'autorité (erreurs 400 affichées).

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CODE_PATTERN = /^\d{6}$/
const PASSWORD_MIN_LENGTH = 8
const PASSWORD_MAX_LENGTH = 72

export function validateRequired(value, label) {
  return value.trim() === '' ? `${label} est obligatoire.` : null
}

export function validateEmail(value) {
  const email = value.trim()
  if (email === '') return "L'adresse e-mail est obligatoire."
  // RGAA 11.11 : le message suggère le format attendu.
  return EMAIL_PATTERN.test(email) ? null : "L'adresse e-mail n'est pas valide (exemple : nom@exemple.fr)."
}

export function validatePassword(value) {
  if (value === '') return 'Le mot de passe est obligatoire.'
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`
  }
  if (value.length > PASSWORD_MAX_LENGTH) {
    return `Le mot de passe ne doit pas dépasser ${PASSWORD_MAX_LENGTH} caractères.`
  }
  if (!/[A-Z]/.test(value)) return 'Le mot de passe doit contenir au moins une majuscule.'
  if (!/\d/.test(value)) return 'Le mot de passe doit contenir au moins un chiffre.'
  return null
}

export function validatePasswordConfirmation(password, confirmation) {
  if (confirmation === '') return 'Veuillez confirmer le mot de passe.'
  return password === confirmation ? null : 'Les mots de passe ne correspondent pas.'
}

export function validateCode(value) {
  const code = value.trim()
  if (code === '') return 'Le code de vérification est obligatoire.'
  return CODE_PATTERN.test(code) ? null : 'Le code doit contenir 6 chiffres.'
}

// Retour (« Envoyer un retour ») : mêmes bornes que le back (tech.md § 9).
const FEEDBACK_MESSAGE_MIN_LENGTH = 10
const FEEDBACK_MESSAGE_MAX_LENGTH = 2000
const FEEDBACK_IMAGE_MAX_BYTES = 3 * 1024 * 1024
export const FEEDBACK_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']

export function validateFeedbackMessage(value) {
  const message = (value ?? '').trim()
  if (!message) return 'Le message est obligatoire.'
  if (message.length < FEEDBACK_MESSAGE_MIN_LENGTH) {
    return `Le message doit contenir au moins ${FEEDBACK_MESSAGE_MIN_LENGTH} caractères.`
  }
  if (message.length > FEEDBACK_MESSAGE_MAX_LENGTH) {
    return `Le message ne doit pas dépasser ${FEEDBACK_MESSAGE_MAX_LENGTH} caractères.`
  }
  return null
}

// `file` : image facultative (File ou objet `{ type, size }`). Le back revérifie le contenu réel.
export function validateFeedbackImage(file) {
  if (!file) return null
  if (!FEEDBACK_IMAGE_TYPES.includes(file.type)) return 'Format non accepté : png, jpeg ou webp.'
  if (file.size > FEEDBACK_IMAGE_MAX_BYTES) return 'Image trop lourde (3 Mo maximum).'
  return null
}
