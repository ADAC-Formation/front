// RGAA 11.10 (audit du 2026-11-28) : chaque FormField déclare `required` s'il est obligatoire (la mention
// « (obligatoire) » ou « (facultatif) » en découle). Liste attendue, formulaire par formulaire.
import { describe, expect, it } from 'vitest'
import { jsxSources } from './css-sheets'

const EXPECTED = {
  'src/components/organisms/LoginForm/LoginForm.jsx': { 'Adresse e-mail': true, 'Mot de passe': true },
  'src/features/auth/components/CodePasswordForm.jsx': {
    'Adresse e-mail': true, 'Code de vérification': true, 'Nouveau mot de passe': true, 'Confirmation du mot de passe': true,
  },
  'src/features/auth/pages/ForgotPasswordPage.jsx': { 'Adresse e-mail': true },
  'src/features/profile/components/ChangePasswordForm.jsx': {
    'Mot de passe actuel': true, 'Nouveau mot de passe': true, 'Confirmation du mot de passe': true,
  },
  'src/features/accounts/pages/AccountFormPage.jsx': { Prénom: true, Nom: true, 'Adresse e-mail': true },
  'src/features/accounts/pages/AccountImportPage.jsx': { 'Fichier Excel (.xlsx, 2 Mo au plus)': true },
  'src/features/formations/pages/FormationImportPage.jsx': { 'Fichier Excel (.xlsx, 2 Mo au plus)': true },
  'src/features/formations/pages/FormationFormPage.jsx': {
    Intitulé: true, Description: false, Catégorie: true, Du: true, Au: true, Modalité: true, Formateur: false,
  },
  'src/features/categories/components/CategoryFormDialog.jsx': { Nom: true, 'Couleur (hexadécimal)': true },
  'src/features/documentTypes/pages/DocumentTypeFormPage.jsx': {
    Nom: true, 'Texte d’aide': false, Délai: false, 'Nombre de jours': true,
  },
  'src/features/feedback/components/FeedbackDialog.jsx': {
    Message: true, 'Capture d’écran (png, jpeg ou webp, 3 Mo maximum)': false,
  },
  'src/features/messagerie/components/MessageComposer.jsx': { Message: true },
  'src/features/messagerie/pages/GroupMessagePage.jsx': { Message: true },
  'src/features/documents/components/MissingDocumentsReminderDialog.jsx': { Message: true },
}

const formFields = (source) =>
  [...source.matchAll(/<FormField([\s\S]*?)\/?>/g)].map(([, props]) => ({
    label: props.match(/label="([^"]*)"/)?.[1] ?? props.match(/label=\{["'`]([^"'`]*)["'`]\}/)?.[1],
    required: /\brequired\b/.test(props),
  }))

describe('Champs obligatoires déclarés (RGAA 11.10)', () => {
  it.each(Object.entries(EXPECTED))('%s', (file, expected) => {
    const actual = Object.fromEntries(formFields(jsxSources[file]).map(({ label, required }) => [label, required]))
    expect(actual).toEqual(expected)
  })

  it('aucun autre fichier n’utilise FormField sans figurer dans la liste', () => {
    const users = Object.entries(jsxSources)
      .filter(([file, source]) => !file.includes('.test.') && !file.includes('molecules/FormField/') && /<FormField\b/.test(source))
      .map(([file]) => file)
    expect(users.sort()).toEqual(Object.keys(EXPECTED).sort())
  })
})
