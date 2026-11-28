import { useEffect, useId, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Menu, X } from 'lucide-react'
import { useCurrentUser } from '../../../features/auth/hooks'
import { MANAGEMENT_ROLES } from '../../../utils/roles'
import styles from './MainMenu.module.css'

const SECTIONS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/formations', label: 'Formations' },
  { to: '/messages', label: 'Messages' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/profile', label: 'Profil' },
]
const MANAGEMENT = { to: '/admin/gestion', label: 'Gestion' }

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

  const sections = MANAGEMENT_ROLES.includes(user.role) ? [...SECTIONS, MANAGEMENT] : SECTIONS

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
          <ul className={styles.list}>
            {sections.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} className={styles.link} onClick={() => setIsOpen(false)}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  )
}

export default MainMenu
