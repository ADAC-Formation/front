import { describe, expect, it } from 'vitest'
import { MAX_MESSAGE_LENGTH } from '../messagerie/messageForm'
import {
  defaultReminderIntro,
  reminderCandidates,
  reminderContent,
  remindersToSend,
  SIGN_OFF,
  validateReminderIntro,
} from './documentReminders'

const lea = { id: 20, prenom: 'Léa', nom: 'Petit' }
const omar = { id: 21, prenom: 'Omar', nom: 'Benali' }
const INSCRIPTIONS = [
  { id: 1, stagiaire: lea },
  { id: 2, stagiaire: omar },
]
const TYPES = [
  { id: 1, nom: 'Pièce d’identité' },
  { id: 2, nom: 'Diplôme' },
  { id: 3, nom: 'Programme', providedBy: 'ADAC' },
]
const doc = (fileName, uploader) => ({ id: fileName, fileName, uploadedBy: { id: uploader.id } })

describe('reminderCandidates', () => {
  it('garde les inscrits à qui il manque un type du stagiaire, avec ces types dans l’ordre reçu', () => {
    const documentsByInscription = {
      1: [doc('Pièce d’identité - recto.pdf', lea)],
      2: [doc('Pièce d’identité - a.pdf', omar), doc('Diplôme - b.pdf', omar)],
    }
    expect(reminderCandidates(INSCRIPTIONS, TYPES, documentsByInscription)).toEqual([
      { inscriptionId: 1, stagiaire: lea, missing: [TYPES[1]] },
    ])
  })

  it('ignore les types fournis par l’ADAC et les fichiers déposés par quelqu’un d’autre', () => {
    const documentsByInscription = { 1: [doc('Diplôme - x.pdf', omar)], 2: [] }
    const [first, second] = reminderCandidates(INSCRIPTIONS, TYPES, documentsByInscription)
    expect(first.missing.map((type) => type.nom)).toEqual(['Pièce d’identité', 'Diplôme'])
    expect(second.missing.map((type) => type.nom)).toEqual(['Pièce d’identité', 'Diplôme'])
  })

  it('ne relance personne quand la formation n’a aucun type à envoyer', () => {
    expect(reminderCandidates(INSCRIPTIONS, [TYPES[2]], { 1: [], 2: [] })).toEqual([])
  })
})

describe('reminderContent', () => {
  it('ajoute à l’introduction la liste des pièces demandées, une par ligne, puis la formule de fin', () => {
    expect(reminderContent('  Bonjour,  ', ['Pièce d’identité', 'Diplôme'])).toBe(
      `Bonjour,\n\n- Pièce d’identité\n- Diplôme\n\n${SIGN_OFF}`,
    )
    expect(SIGN_OFF).toBe('Si vous avez des questions à ce sujet, je suis à votre disposition.')
  })
})

describe('defaultReminderIntro', () => {
  it('nomme la formation et dit où déposer', () => {
    const intro = defaultReminderIntro({ intitule: 'Premiers secours PSC1' })
    expect(intro).toContain('« Premiers secours PSC1 »')
    expect(intro).toContain('« Mes documents »')
  })
})

describe('remindersToSend', () => {
  const candidates = [
    { inscriptionId: 1, stagiaire: lea, missing: [TYPES[0], TYPES[1]] },
    { inscriptionId: 2, stagiaire: omar, missing: [TYPES[1]] },
  ]

  it('envoie à chaque stagiaire coché les pièces cochées', () => {
    const selection = { 20: new Set([2]), 21: new Set([2]) }
    expect(remindersToSend(candidates, selection, 'Bonjour,')).toEqual([
      { stagiaire: lea, content: `Bonjour,\n\n- Diplôme\n\n${SIGN_OFF}` },
      { stagiaire: omar, content: `Bonjour,\n\n- Diplôme\n\n${SIGN_OFF}` },
    ])
  })

  it('écarte un stagiaire décoché ou sans aucune pièce cochée', () => {
    const selection = { 20: new Set(), 21: undefined }
    expect(remindersToSend(candidates, selection, 'Bonjour,')).toEqual([])
  })
})

describe('validateReminderIntro', () => {
  it('exige une introduction', () => {
    expect(validateReminderIntro('   ', [])).toBe('Le message est obligatoire.')
  })

  it('refuse une introduction qui fait dépasser la limite d’un message', () => {
    const reminders = [{ content: 'x'.repeat(MAX_MESSAGE_LENGTH + 1) }]
    expect(validateReminderIntro('Bonjour', reminders)).toBe(
      `Le message ne doit pas dépasser ${MAX_MESSAGE_LENGTH} caractères avec la liste des pièces.`,
    )
  })

  it('accepte une introduction raisonnable', () => {
    expect(validateReminderIntro('Bonjour', [{ content: 'Bonjour\n\n- Diplôme' }])).toBeNull()
  })
})
