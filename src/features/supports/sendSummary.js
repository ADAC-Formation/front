// Récapitulatif de l'envoi d'un support (NOTES-08, K6), sur le modèle de `enrollmentSummary` (J4) :
// `{ sent: formations[], failed: [{ formation, message }] }` → `{ sentText, failedText }`, `null` pour une partie vide.
// Les raisons sont séparées par « ; » parce qu'un message du back peut contenir une virgule. Rendu en texte par l'appelant.
export function sendSummary({ sent, failed }) {
  const sentText = sent.length > 0 ? `Envoyé dans : ${sent.map((formation) => formation.intitule).join(', ')}.` : null
  const failedText =
    failed.length > 0
      ? `Envoi impossible : ${failed.map(({ formation, message }) => `${formation.intitule} (${message})`).join(' ; ')}.`
      : null
  return { sentText, failedText }
}
