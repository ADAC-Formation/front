import { useEffect, useId, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Menu, X } from 'lucide-react'
import { useCurrentUser } from '../../../features/auth/hooks'
import { MANAGEMENT_ROLES, ROLES } from '../../../utils/roles'
import styles from './MainMenu.module.css'

const HOME = { to: '/', label: 'Accueil', end: true }
const FORMATIONS = { to: '/formations', label: 'Formations' }
const COMMON_SECTIONS = [
  { to: '/messages', label: 'Messages' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/profile', label: 'Profil' },
]

// Sous « Gestion », les rubriques de la page Gestion (G32). « Profils » n'a pas de page à lui : c'est un intitulé
// qui regroupe Stagiaires et Formateurs (ordre de la tuile). Documents : le catalogue des types pour la chargée de
// formation, « Mes documents » pour le formateur (NOTES-08, K1), comme les tuiles de sa page Gestion.
const MANAGEMENT_FORMATIONS = { to: '/admin/formations', label: 'Formations' }
const MANAGEMENT_DOCUMENTS = { to: '/admin/documents', label: 'Documents' }
const FORMATEUR_DOCUMENTS = { to: '/mes-documents', label: 'Documents' }
const MANAGEMENT_PROFILES = {
  label: 'Profils',
  children: [
    { to: '/admin/stagiaires', label: 'Stagiaires' },
    { to: '/admin/formateurs', label: 'Formateurs' },
  ],
}

const managementSection = (role) => ({
  to: '/admin/gestion',
  label: 'Gestion',
  children:
    role === ROLES.SUPER_ADMIN
      ? [MANAGEMENT_FORMATIONS, MANAGEMENT_DOCUMENTS, MANAGEMENT_PROFILES]
      : [MANAGEMENT_FORMATIONS, FORMATEUR_DOCUMENTS, MANAGEMENT_PROFILES],
})

// Chargée de formation et formateur : « Gestion » prend la place de « Formations » (qu'elle contient), juste sous Accueil.
const sectionsFor = (role) =>
  MANAGEMENT_ROLES.includes(role)
    ? [HOME, managementSection(role), ...COMMON_SECTIONS]
    : [HOME, FORMATIONS, ...COMMON_SECTIONS]

// Une liste de rubriques ; une rubrique à sous-rubriques porte une liste imbriquée, en retrait.
const MenuList = ({ items, nested = false, onNavigate }) => (
  <ul className={nested ? styles.sublist : styles.list}>
    {items.map(({ to, label, end, children }) => (
      <li key={to ?? label}>
        {to ? (
          <NavLink to={to} end={end} className={styles.link} onClick={onNavigate}>
            {label}
          </NavLink>
        ) : (
          <span className={styles.group}>{label}</span>
        )}
        {children && <MenuList items={children} nested onNavigate={onNavigate} />}
      </li>
    ))}
  </ul>
)

// Menu de navigation principal (RGAA 12.1) : bouton « Menu » en haut à gauche, qui déroule les rubriques du
// rôle ; la page en cours porte `aria-current="page"`. Personne connectée seulement. Se ferme sur Échap (le
// focus revient au bouton), au clic ailleurs et en changeant de page. Le mot « Menu » n'est affiché qu'à partir
// de 1024 px (au-dessous, il chevaucherait le logo) ; il reste le nom accessible du bouton.
const MainMenu = () => {
  const { user } = useCurrentUser()
  const [isOpen, setIsOpen] = useState(false)
  const navRef = useRef(null)
  const buttonRef = useRef(null)
  const panelId = useId()
  const { pathname } = useLocation()
  const [openedOn, setOpenedOn] = useState(pathname)

  // Changer de page referme le menu (lien suivi, retour arrière…).
  if (openedOn !== pathname) {
    setOpenedOn(pathname)
    if (isOpen) setIsOpen(false)
  }

  useEffect(() => {
    if (!isOpen) return undefined
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      buttonRef.current?.focus()
    }
    const onPointer = (event) => {
      if (!navRef.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onPointer)
    }
  }, [isOpen])

  if (!user) return null

  return (
    <nav ref={navRef} className={styles.nav} aria-label="Menu principal">
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        <span className={styles.label}>Menu</span>
      </button>

      {isOpen && (
        <div id={panelId} className={styles.panel}>
          <MenuList items={sectionsFor(user.role)} onNavigate={() => setIsOpen(false)} />
        </div>
      )}
    </nav>
  )
}

export default MainMenu
