import apiClient from '../../api/Axiosclient'
import { ApiError } from '../../api/ApiError'

// Appels vers /documents (contrat : back-readonly/docs/tech.md § 6). Les erreurs arrivent déjà
// normalisées en ApiError (intercepteur du client).

// Cible d'un document : `{ formationId }` (supports d'une formation), `{ inscriptionId }` (documents du
// stagiaire, 028) ou `{ userId }` (fichiers du compte d'un formateur) ; exactement une : le back l'exige
// (tech.md § 6). Avec `userId` seulement, `category` : `'QUALIFICATION'` (« Parcours et qualifications », NOTES-07,
// valeur du back si absente) ou `'LIBRARY'` (« Supports à envoyer », NOTES-08).
const TARGET_FIELDS = ['formationId', 'inscriptionId', 'userId']

function targetParams(target) {
  const fields = TARGET_FIELDS.filter((field) => target[field] != null)
  if (fields.length !== 1) {
    throw new TypeError('Cible de document invalide : fournir exactement un de formationId, inscriptionId ou userId')
  }
  if (target.category != null && fields[0] !== 'userId') {
    throw new TypeError('Cible de document invalide : la catégorie ne va qu’avec userId')
  }
  return { [fields[0]]: target[fields[0]], ...(target.category != null && { category: target.category }) }
}

export async function listDocuments(target) {
  const { data } = await apiClient.get('/documents', { params: targetParams(target) })
  return data
}

// Un fichier par requête, multipart (champs `file`, la cible : `formationId`, `inscriptionId` ou `userId`, et
// `category` le cas échéant). On retire l'en-tête JSON par défaut du client pour que le navigateur écrive lui-même
// le multipart et sa limite.
export async function uploadDocument(file, target) {
  const body = new FormData()
  body.append('file', file)
  Object.entries(targetParams(target)).forEach(([field, value]) => body.append(field, String(value)))
  const { data } = await apiClient.post('/documents', body, { headers: { 'Content-Type': undefined } })
  return data
}

// Envoie un support dans une formation : le back en crée une copie indépendante (tech.md § 6, NOTES-08).
export async function copyDocument(id, formationId) {
  const { data } = await apiClient.post(`/documents/${id}/copies`, { formationId })
  return data
}

export async function deleteDocument(id) {
  await apiClient.delete(`/documents/${id}`)
}

// Messages français quand le back refuse un téléchargement : avec `responseType: 'blob'`, le corps
// d'erreur arrive en Blob et l'intercepteur n'en lit pas le `message` (G1).
const DOWNLOAD_ERRORS = {
  403: "Vous n'avez pas accès à ce document.",
  404: 'Document introuvable : il a peut-être été supprimé.',
}

// Renvoie le binaire du document (proxy du back, derrière la session) ; jamais `fileUrl`.
export async function downloadDocument(id) {
  try {
    const { data } = await apiClient.get(`/documents/${id}/download`, { responseType: 'blob' })
    return data
  } catch (error) {
    const message = DOWNLOAD_ERRORS[error.status]
    if (!message) throw error
    throw new ApiError({ status: error.status, message, details: error.details })
  }
}
