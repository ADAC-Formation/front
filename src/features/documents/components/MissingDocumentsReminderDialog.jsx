import { useId, useRef, useState } from 'react'
import Alert from '../../../components/atoms/Alert/Alert'
import FormField from '../../../components/molecules/FormField/FormField'
import { useModalFocus } from '../../../hooks/useModalFocus'
import { defaultReminderIntro, remindersToSend, SIGN_OFF, validateReminderIntro } from '../documentReminders'
import { useSendDocumentReminders } from '../hooks'
import styles from './MissingDocumentsReminderDialog.module.css'

const stagiaires = (count) => `${count} stagiaire${count > 1 ? 's' : ''}`
const fullName = (stagiaire) => `${stagiaire.prenom} ${stagiaire.nom}`

// Tout est coché à l'ouverture : chaque stagiaire et chacune de ses pièces manquantes.
const allSelected = (candidates) =>
  Object.fromEntries(candidates.map(({ stagiaire, missing }) => [stagiaire.id, new Set(missing.map((type) => type.id))]))

// Boîte de relance des pièces manquantes (NOTES-23) : texte d'introduction commun et modifiable, puis chaque
// stagiaire avec ses pièces manquantes, tout décochable. Chaque stagiaire retenu reçoit un message individuel :
// l'introduction suivie de SES pièces cochées (le back y joint une notification). Sur un échec partiel, la boîte
// reste ouverte avec les seuls stagiaires à relancer encore. `onSent(nombre)` : tout est parti. Noms en texte.
const MissingDocumentsReminderDialog = ({ formation, candidates, onSent, onCancel }) => {
  const titleId = useId()
  const dialogRef = useRef(null)
  const introRef = useRef(null)
  const { mutate, isPending } = useSendDocumentReminders()

  const [intro, setIntro] = useState(() => defaultReminderIntro(formation))
  const [selection, setSelection] = useState(() => allSelected(candidates))
  const [sentIds, setSentIds] = useState(() => new Set())
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const cancel = () => !isPending && onCancel()
  const handleKeyDown = useModalFocus({ dialogRef, initialFocusRef: introRef, onCancel: cancel })

  const remaining = candidates.filter(({ stagiaire }) => !sentIds.has(stagiaire.id))
  const reminders = remindersToSend(remaining, selection, intro)
  const count = reminders.length

  const toggleStagiaire = ({ stagiaire, missing }) =>
    setSelection((current) => ({
      ...current,
      [stagiaire.id]: current[stagiaire.id] ? undefined : new Set(missing.map((type) => type.id)),
    }))

  const toggleType = (stagiaireId, typeId) =>
    setSelection((current) => {
      const next = new Set(current[stagiaireId])
      if (!next.delete(typeId)) next.add(typeId)
      return { ...current, [stagiaireId]: next }
    })

  const submit = (event) => {
    event.preventDefault()
    if (isPending || count === 0) return
    const refusal = validateReminderIntro(intro, reminders)
    setError(refusal)
    if (refusal) return
    mutate(reminders, {
      onSuccess: ({ sent, failures }) => {
        const totalSent = sentIds.size + sent.length
        if (failures.length === 0) {
          onSent(totalSent)
          return
        }
        setSentIds((current) => new Set([...current, ...sent.map((stagiaire) => stagiaire.id)]))
        setResult({ totalSent, failures })
      },
    })
  }

  return (
    <div className={styles.backdrop}>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Échap et piège du focus de la boîte de dialogue (useModalFocus) */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={styles.dialog}
        onKeyDown={handleKeyDown}
      >
        <h2 id={titleId} className={styles.title}>
          Relancer les documents manquants
        </h2>
        <p className={styles.intro}>
          Chaque stagiaire coché reçoit un message individuel, avec une notification : le texte ci-dessous, suivi de
          la liste de ses pièces cochées, puis de « {SIGN_OFF} »
        </p>

        {result && (
          <>
            {result.totalSent > 0 && (
              <p role="status" className={styles.intro}>
                Relance envoyée à {stagiaires(result.totalSent)}.
              </p>
            )}
            <Alert variant="error">
              Échec de la relance pour :
              <ul className={styles.failures}>
                {result.failures.map(({ stagiaire, message }) => (
                  <li key={stagiaire.id}>
                    {fullName(stagiaire)} : {message}
                  </li>
                ))}
              </ul>
            </Alert>
          </>
        )}

        <form className={styles.form} onSubmit={submit} noValidate>
          <FormField
            ref={introRef}
            as="textarea"
            label="Message"
            name="reminder-intro"
            required
            rows={5}
            value={intro}
            onChange={(event) => setIntro(event.target.value)}
            error={error}
          />

          <div className={styles.recipients}>
            {remaining.map((candidate) => {
              const { stagiaire, missing } = candidate
              const chosen = selection[stagiaire.id]
              return (
                <fieldset key={stagiaire.id} className={styles.recipient}>
                  <legend className={styles.recipientName}>
                    <label className={styles.check}>
                      <input type="checkbox" checked={Boolean(chosen)} onChange={() => toggleStagiaire(candidate)} />
                      {fullName(stagiaire)}
                    </label>
                  </legend>
                  <ul className={styles.types}>
                    {missing.map((type) => (
                      <li key={type.id}>
                        <label className={styles.check} data-disabled={!chosen}>
                          <input
                            type="checkbox"
                            checked={Boolean(chosen?.has(type.id))}
                            disabled={!chosen}
                            onChange={() => toggleType(stagiaire.id, type.id)}
                          />
                          {type.nom}
                        </label>
                      </li>
                    ))}
                  </ul>
                </fieldset>
              )
            })}
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancel} onClick={cancel}>
              {result ? 'Fermer' : 'Annuler'}
            </button>
            <button type="submit" className={styles.submit} disabled={count === 0 || isPending}>
              {count > 0 ? `Envoyer à ${stagiaires(count)}` : 'Envoyer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default MissingDocumentsReminderDialog
