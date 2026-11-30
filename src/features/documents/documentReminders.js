import { MAX_MESSAGE_LENGTH, validateMessage } from '../messagerie/messageForm'
import { inscritDocumentProgress } from './inscritProgress'

// Relance des pièces manquantes depuis la formation (NOTES-23) : un message individuel par stagiaire, fait d'une
// introduction commune et de la liste de SES pièces cochées. Même définition du « manquant » que la checklist
// (G34) : un type fourni par le stagiaire sans aucun fichier déposé par lui. Sans rendu ni appel réseau.

// `documentsByInscription` : `{ [inscriptionId]: documents[] }`. Ordre des inscrits et des types conservé.
export function reminderCandidates(inscriptions, types, documentsByInscription) {
  return inscriptions
    .map(({ id, stagiaire }) => {
      const { slots } = inscritDocumentProgress(types, documentsByInscription[id] ?? [], stagiaire.id)
      const missing = slots.filter((slot) => slot.documents.length === 0).map((slot) => slot.type)
      return { inscriptionId: id, stagiaire, missing }
    })
    .filter((candidate) => candidate.missing.length > 0)
}

export function defaultReminderIntro(formation) {
  return (
    `Bonjour,\n\nIl vous manque encore des documents pour la formation « ${formation.intitule} ». ` +
    'Merci de les déposer depuis la page de la formation, section « Mes documents » :'
  )
}

// Formule de fin, ajoutée après la liste des pièces de chaque message (choix de Manon, 2026-11-30).
export const SIGN_OFF = 'Si vous avez des questions à ce sujet, je suis à votre disposition.'

export function reminderContent(intro, typeNames) {
  return `${intro.trim()}\n\n${typeNames.map((name) => `- ${name}`).join('\n')}\n\n${SIGN_OFF}`
}

// `selection` : `{ [stagiaireId]: Set<typeId> }` ; absent = stagiaire décoché. Un stagiaire sans pièce cochée
// ne reçoit rien.
export function remindersToSend(candidates, selection, intro) {
  return candidates.flatMap(({ stagiaire, missing }) => {
    const chosen = selection[stagiaire.id]
    const names = missing.filter((type) => chosen?.has(type.id)).map((type) => type.nom)
    return names.length > 0 ? [{ stagiaire, content: reminderContent(intro, names) }] : []
  })
}

// Mêmes règles qu'un message (H9) ; la limite du back s'applique au message complet de chaque stagiaire.
export function validateReminderIntro(intro, reminders) {
  const empty = validateMessage(intro)
  if (empty && intro.trim() === '') return empty
  if (reminders.some(({ content }) => content.length > MAX_MESSAGE_LENGTH)) {
    return `Le message ne doit pas dépasser ${MAX_MESSAGE_LENGTH} caractères avec la liste des pièces.`
  }
  return null
}
