import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/ApiError'
import { DOCUMENTS, mockDocumentApi } from '../../test/documents'
import { USERS } from '../../test/session'
import { renderWithProviders } from '../../test/render'
import { copyDocument, downloadDocument, uploadDocument } from './api'
import { useDeleteDocument, useDocuments, useDownloadDocument, useSendSupport, useUploadDocuments } from './hooks'
import { saveBlob } from './saveBlob'

vi.mock('./saveBlob', () => ({ saveBlob: vi.fn() }))

const pdf = (name, size = 1000) => new File([new Uint8Array(size)], name, { type: 'application/pdf' })

function ListProbe({ formationId = 101 }) {
  const { data, isLoading, isError, error } = useDocuments({ formationId })
  if (isLoading) return <p>chargement</p>
  if (isError) return <p>erreur {error.status}</p>
  return (
    <ul>
      {data.map((document) => (
        <li key={document.id}>{document.fileName}</li>
      ))}
    </ul>
  )
}

describe('useDocuments', () => {
  it('liste les documents de la formation demandée', async () => {
    const api = mockDocumentApi()
    renderWithProviders(<ListProbe />)
    expect(await screen.findByText('Support de cours.pdf')).toBeInTheDocument()
    expect(api.calls.listUrls[0]).toContain('formationId=101')
  })

  it("remonte l'erreur en ApiError", async () => {
    mockDocumentApi(undefined, { errors: { list: { status: 500 } } })
    renderWithProviders(<ListProbe />)
    expect(await screen.findByText('erreur 500')).toBeInTheDocument()
  })
})

function UploadProbe({ files }) {
  const { upload, isPending, result } = useUploadDocuments({ formationId: 101 })
  const list = useDocuments({ formationId: 101 })
  return (
    <>
      <button onClick={() => upload(files)}>envoyer</button>
      {isPending && <p>en cours</p>}
      {result && (
        <>
          <p>{`envoyés ${result.uploaded}`}</p>
          <ul>
            {result.rejections.map(({ name, message }) => (
              <li key={name}>{`${name} : ${message}`}</li>
            ))}
          </ul>
        </>
      )}
      <ul>{list.data?.map((document) => <li key={document.id}>{`liste ${document.fileName}`}</li>)}</ul>
    </>
  )
}

describe('useUploadDocuments', () => {
  it('envoie un POST par fichier valide, dans l’ordre, avec le formationId', async () => {
    const api = mockDocumentApi()
    renderWithProviders(<UploadProbe files={[pdf('a.pdf'), pdf('b.pdf'), pdf('c.pdf')]} />)
    await screen.findByText('liste Programme.docx')
    await userEvent.click(screen.getByText('envoyer'))
    expect(await screen.findByText('envoyés 3')).toBeInTheDocument()
    expect(api.calls.uploaded.map(({ fileName, formationId }) => [fileName, formationId])).toEqual([
      ['a.pdf', 101],
      ['b.pdf', 101],
      ['c.pdf', 101],
    ])
  })

  it('refuse un fichier invalide sans appel et envoie les autres', async () => {
    const api = mockDocumentApi()
    const exe = new File(['x'], 'virus.exe')
    renderWithProviders(<UploadProbe files={[exe, pdf('bon.pdf')]} />)
    await userEvent.click(await screen.findByText('envoyer'))
    expect(await screen.findByText(/virus\.exe : Format non autorisé/)).toBeInTheDocument()
    expect(screen.getByText('envoyés 1')).toBeInTheDocument()
    expect(api.calls.uploaded.map((upload) => upload.fileName)).toEqual(['bon.pdf'])
  })

  it('un 400 du back sur un fichier n’arrête pas les suivants et garde son message', async () => {
    const api = mockDocumentApi(undefined, {
      errors: { upload: (name) => (name === 'b.pdf' ? { status: 400, message: 'Format non autorisé' } : null) },
    })
    renderWithProviders(<UploadProbe files={[pdf('a.pdf'), pdf('b.pdf'), pdf('c.pdf')]} />)
    await userEvent.click(await screen.findByText('envoyer'))
    expect(await screen.findByText('b.pdf : Format non autorisé')).toBeInTheDocument()
    expect(screen.getByText('envoyés 2')).toBeInTheDocument()
    expect(api.calls.uploaded.map((upload) => upload.fileName)).toEqual(['a.pdf', 'b.pdf', 'c.pdf'])
  })

  it('recharge la liste une seule fois à la fin, même si tout a échoué', async () => {
    const api = mockDocumentApi(undefined, { errors: { upload: { status: 403, message: 'Accès refusé' } } })
    renderWithProviders(<UploadProbe files={[pdf('a.pdf'), pdf('b.pdf')]} />)
    await screen.findByText('liste Programme.docx')
    const before = api.calls.list
    await userEvent.click(screen.getByText('envoyer'))
    await screen.findByText('a.pdf : Accès refusé')
    await waitFor(() => expect(api.calls.list).toBe(before + 1))
  })

  it('fait apparaître les documents envoyés dans la liste rechargée', async () => {
    mockDocumentApi()
    renderWithProviders(<UploadProbe files={[pdf('nouveau.pdf')]} />)
    await userEvent.click(await screen.findByText('envoyer'))
    expect(await screen.findByText('liste nouveau.pdf')).toBeInTheDocument()
  })
})

function DeleteProbe() {
  const remove = useDeleteDocument()
  const list = useDocuments({ formationId: 101 })
  return (
    <>
      <button onClick={() => remove.mutate(501)}>supprimer</button>
      {remove.isError && <p>{`erreur ${remove.error.status}`}</p>}
      <ul>{list.data?.map((document) => <li key={document.id}>{document.fileName}</li>)}</ul>
    </>
  )
}

describe('useDeleteDocument', () => {
  it('supprime puis recharge la liste', async () => {
    const api = mockDocumentApi()
    renderWithProviders(<DeleteProbe />)
    await screen.findByText('Support de cours.pdf')
    await userEvent.click(screen.getByText('supprimer'))
    await waitFor(() => expect(screen.queryByText('Support de cours.pdf')).not.toBeInTheDocument())
    expect(api.calls.deleted).toEqual([501])
  })

  it('recharge aussi la liste sur un 404 (le document n’existe plus)', async () => {
    const api = mockDocumentApi(undefined, { errors: { delete: { status: 404, message: 'Introuvable' } } })
    renderWithProviders(<DeleteProbe />)
    await screen.findByText('Support de cours.pdf')
    const before = api.calls.list
    await userEvent.click(screen.getByText('supprimer'))
    expect(await screen.findByText('erreur 404')).toBeInTheDocument()
    await waitFor(() => expect(api.calls.list).toBe(before + 1))
  })

  it('ne recharge pas la liste sur un 403', async () => {
    const api = mockDocumentApi(undefined, { errors: { delete: { status: 403, message: 'Interdit' } } })
    renderWithProviders(<DeleteProbe />)
    await screen.findByText('Support de cours.pdf')
    const before = api.calls.list
    await userEvent.click(screen.getByText('supprimer'))
    expect(await screen.findByText('erreur 403')).toBeInTheDocument()
    expect(api.calls.list).toBe(before)
  })
})

describe('téléchargement', () => {
  beforeEach(() => saveBlob.mockClear())

  it('downloadDocument renvoie le binaire du back', async () => {
    mockDocumentApi()
    const blob = await downloadDocument(501)
    expect(await blob.text()).toBe('contenu de Support de cours.pdf')
  })

  it.each([
    [403, /pas accès/i],
    [404, /introuvable/i],
  ])('un %i devient une ApiError lisible (corps blob non exploitable)', async (status, message) => {
    mockDocumentApi(undefined, { errors: { download: { status, message: 'Message du back' } } })
    const error = await downloadDocument(501).catch((caught) => caught)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(status)
    expect(error.message).toMatch(message)
  })

  function DownloadProbe() {
    const download = useDownloadDocument()
    return (
      <>
        <button onClick={() => download.mutate({ id: 501, fileName: 'Support de cours.pdf' })}>télécharger</button>
        {download.isError && <p>{download.error.message}</p>}
      </>
    )
  }

  it('enregistre le fichier reçu sous le nom du document', async () => {
    const api = mockDocumentApi()
    renderWithProviders(<DownloadProbe />)
    await userEvent.click(screen.getByText('télécharger'))
    await waitFor(() => expect(saveBlob).toHaveBeenCalledTimes(1))
    expect(api.calls.downloaded).toEqual([501])
    expect(saveBlob.mock.calls[0][1]).toBe('Support de cours.pdf')
    expect(await saveBlob.mock.calls[0][0].text()).toBe('contenu de Support de cours.pdf')
  })

  it('n’enregistre rien et expose l’erreur sur un 403', async () => {
    mockDocumentApi(undefined, { errors: { download: { status: 403, message: 'x' } } })
    renderWithProviders(<DownloadProbe />)
    await userEvent.click(screen.getByText('télécharger'))
    expect(await screen.findByText(/pas accès/i)).toBeInTheDocument()
    expect(saveBlob).not.toHaveBeenCalled()
  })
})

// Cible par inscription (028, G8) : le stagiaire dépose sur son `inscriptionId`, jamais sur une formation.
const MY_DOCUMENT = {
  id: 601,
  fileName: 'Justificatif.pdf',
  fileUrl: 'https://supabase.test/storage/601',
  fileSize: 1000,
  mimeType: 'application/pdf',
  uploadedBy: USERS.STAGIAIRE,
  formationId: null,
  inscriptionId: 7,
  createdAt: '2026-03-01T10:00:00',
}

function InscriptionProbe({ files = [], enabled = true }) {
  const target = { inscriptionId: 7 }
  const list = useDocuments(target, { enabled })
  const { upload, result } = useUploadDocuments(target)
  return (
    <>
      <button onClick={() => upload(files)}>envoyer</button>
      {result && <p>{`envoyés ${result.uploaded}`}</p>}
      <ul>{list.data?.map((document) => <li key={document.id}>{`liste ${document.fileName}`}</li>)}</ul>
    </>
  )
}

describe('documents ciblés par inscription', () => {
  it("liste avec le paramètre inscriptionId, sans formationId", async () => {
    const api = mockDocumentApi([...DOCUMENTS, MY_DOCUMENT])
    renderWithProviders(<InscriptionProbe />)
    expect(await screen.findByText('liste Justificatif.pdf')).toBeInTheDocument()
    expect(screen.queryByText('liste Support de cours.pdf')).not.toBeInTheDocument()
    expect(api.calls.listUrls[0]).toContain('inscriptionId=7')
    expect(api.calls.listUrls[0]).not.toContain('formationId')
  })

  it("n'émet aucun appel quand la liste est désactivée", async () => {
    const api = mockDocumentApi([MY_DOCUMENT])
    renderWithProviders(<InscriptionProbe enabled={false} />)
    await userEvent.click(screen.getByText('envoyer'))
    expect(api.calls.list).toBe(0)
  })

  it("envoie chaque fichier avec l'inscriptionId (jamais le formationId) puis recharge la liste", async () => {
    const api = mockDocumentApi([MY_DOCUMENT])
    renderWithProviders(<InscriptionProbe files={[pdf('a.pdf'), pdf('b.pdf')]} />)
    await screen.findByText('liste Justificatif.pdf')
    await userEvent.click(screen.getByText('envoyer'))
    expect(await screen.findByText('envoyés 2')).toBeInTheDocument()
    expect(api.calls.uploaded.map(({ fileName, formationId, inscriptionId }) => [fileName, formationId, inscriptionId])).toEqual([
      ['a.pdf', null, 7],
      ['b.pdf', null, 7],
    ])
    expect(await screen.findByText('liste b.pdf')).toBeInTheDocument()
  })
})

// « Parcours et qualifications » d'un formateur (NOTES-07, design D-5) : cible `{ userId }`.
const CV = {
  id: 701,
  fileName: 'CV Jeanne.pdf',
  fileSize: 2048,
  mimeType: 'application/pdf',
  uploadedBy: { id: USERS.ADMIN.id, prenom: USERS.ADMIN.prenom, nom: USERS.ADMIN.nom },
  formationId: null,
  inscriptionId: null,
  userId: USERS.ADMIN.id,
  createdAt: '2026-11-30T09:00:00Z',
}

function AccountProbe({ files = [] }) {
  const target = { userId: USERS.ADMIN.id }
  const list = useDocuments(target)
  const { upload, result } = useUploadDocuments(target)
  return (
    <>
      <button onClick={() => upload(files)}>envoyer</button>
      {result && <p>{`envoyés ${result.uploaded}`}</p>}
      <ul>{list.data?.map((document) => <li key={document.id}>{`liste ${document.fileName}`}</li>)}</ul>
    </>
  )
}

describe('documents rattachés à un compte formateur', () => {
  it('liste avec le seul paramètre userId', async () => {
    const api = mockDocumentApi([...DOCUMENTS, CV])
    renderWithProviders(<AccountProbe />)
    expect(await screen.findByText('liste CV Jeanne.pdf')).toBeInTheDocument()
    expect(screen.queryByText('liste Support de cours.pdf')).not.toBeInTheDocument()
    expect(api.calls.listUrls[0]).toContain(`userId=${USERS.ADMIN.id}`)
    expect(api.calls.listUrls[0]).not.toMatch(/formationId|inscriptionId/)
  })

  it('envoie chaque fichier avec le userId seul puis recharge la liste', async () => {
    const api = mockDocumentApi([CV])
    renderWithProviders(<AccountProbe files={[pdf('diplome.pdf')]} />)
    await screen.findByText('liste CV Jeanne.pdf')
    await userEvent.click(screen.getByText('envoyer'))
    expect(await screen.findByText('envoyés 1')).toBeInTheDocument()
    expect(api.calls.uploaded).toEqual([{ fileName: 'diplome.pdf', formationId: null, inscriptionId: null, userId: USERS.ADMIN.id }])
    expect(await screen.findByText('liste diplome.pdf')).toBeInTheDocument()
  })
})

describe('uploadDocument : cible', () => {
  it.each([
    ['les deux', { formationId: 101, inscriptionId: 7 }],
    ['formation et compte', { formationId: 101, userId: 4 }],
    ['aucun', {}],
  ])('refuse une cible avec %s identifiant, sans appel', async (_label, target) => {
    const api = mockDocumentApi()
    await expect(uploadDocument(pdf('a.pdf'), target)).rejects.toThrow()
    expect(api.calls.uploaded).toEqual([])
  })

  it('refuse une catégorie sans userId, sans appel', async () => {
    const api = mockDocumentApi()
    await expect(uploadDocument(pdf('a.pdf'), { formationId: 101, category: 'LIBRARY' })).rejects.toThrow()
    expect(api.calls.uploaded).toEqual([])
  })
})

// « Supports à envoyer » d'un formateur (NOTES-08, K4, design D-4) : cible `{ userId, category: 'LIBRARY' }`.
const SUPPORT = { ...CV, id: 801, fileName: 'Diaporama.pdf', category: 'LIBRARY' }

function CategoryProbe({ category, files = [] }) {
  const target = { userId: USERS.ADMIN.id, category }
  const list = useDocuments(target)
  const { upload, result } = useUploadDocuments(target)
  return (
    <section aria-label={category}>
      <button onClick={() => upload(files)}>{`envoyer ${category}`}</button>
      {result && <p>{`envoyés ${result.uploaded}`}</p>}
      <ul>{list.data?.map((document) => <li key={document.id}>{`${category} ${document.fileName}`}</li>)}</ul>
    </section>
  )
}

describe('catégorie des fichiers de compte', () => {
  it('liste une catégorie avec userId et category, sans mélanger les deux listes', async () => {
    const api = mockDocumentApi([CV, SUPPORT])
    renderWithProviders(
      <>
        <CategoryProbe category="QUALIFICATION" />
        <CategoryProbe category="LIBRARY" />
      </>,
    )
    expect(await screen.findByText('LIBRARY Diaporama.pdf')).toBeInTheDocument()
    expect(await screen.findByText('QUALIFICATION CV Jeanne.pdf')).toBeInTheDocument()
    expect(screen.queryByText('LIBRARY CV Jeanne.pdf')).not.toBeInTheDocument()
    expect(screen.queryByText('QUALIFICATION Diaporama.pdf')).not.toBeInTheDocument()
    expect(api.calls.listUrls.some((url) => url.includes('category=LIBRARY'))).toBe(true)
  })

  it('envoie la catégorie avec le fichier', async () => {
    const api = mockDocumentApi([SUPPORT])
    renderWithProviders(<CategoryProbe category="LIBRARY" files={[pdf('fiche.pdf')]} />)
    await screen.findByText('LIBRARY Diaporama.pdf')
    await userEvent.click(screen.getByText('envoyer LIBRARY'))
    expect(await screen.findByText('LIBRARY fiche.pdf')).toBeInTheDocument()
    expect(api.calls.uploaded).toEqual([
      { fileName: 'fiche.pdf', formationId: null, inscriptionId: null, userId: USERS.ADMIN.id, category: 'LIBRARY' },
    ])
  })
})

describe('copyDocument', () => {
  it('poste { formationId } et renvoie la copie', async () => {
    const api = mockDocumentApi([SUPPORT])
    const copy = await copyDocument(SUPPORT.id, 101)
    expect(api.calls.copied).toEqual([{ id: SUPPORT.id, formationId: 101 }])
    expect(copy).toMatchObject({ fileName: 'Diaporama.pdf', formationId: 101, userId: null, category: null })
  })
})

const FORMATION_A = { id: 101, intitule: 'Formation A' }
const FORMATION_B = { id: 102, intitule: 'Formation B' }

function SendProbe({ formations }) {
  const send = useSendSupport()
  const { data } = useDocuments({ formationId: 101 })
  return (
    <>
      <button onClick={() => send.mutate({ support: SUPPORT, formations })}>envoyer le support</button>
      {send.data && (
        <p>{`envoyé ${send.data.sent.map((f) => f.intitule).join(',')} | échec ${send.data.failed
          .map(({ formation, message }) => `${formation.intitule}: ${message}`)
          .join(',')}`}</p>
      )}
      <ul>{data?.map((document) => <li key={document.id}>{`formation ${document.fileName}`}</li>)}</ul>
    </>
  )
}

describe('useSendSupport', () => {
  it('copie dans chaque formation, note les échecs sans s’arrêter et recharge les formations servies', async () => {
    const api = mockDocumentApi([SUPPORT], {
      errors: { copy: (formationId) => (formationId === 102 ? { status: 409, message: 'La formation est archivée' } : null) },
    })
    renderWithProviders(<SendProbe formations={[FORMATION_B, FORMATION_A]} />)
    await userEvent.click(screen.getByText('envoyer le support'))
    expect(await screen.findByText('envoyé Formation A | échec Formation B: La formation est archivée')).toBeInTheDocument()
    expect(api.calls.copied).toEqual([
      { id: SUPPORT.id, formationId: 102 },
      { id: SUPPORT.id, formationId: 101 },
    ])
    expect(await screen.findByText('formation Diaporama.pdf')).toBeInTheDocument()
  })
})
