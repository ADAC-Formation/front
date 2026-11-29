import { useId } from 'react'
import { CalendarDays, FileText, MessageSquare } from 'lucide-react'
import styles from './WelcomePanel.module.css'

// Panneau d'accueil de la page de connexion (D72, NOTES-14) : dit ce qu'est le site et ce qu'on y trouve.
// Libellés provisoires tant que l'ADAC n'a pas tranché le vocabulaire (questions-pour-adac.md §F).
const FEATURES = [
  { icon: CalendarDays, label: 'Vos formations et leurs dates' },
  { icon: FileText, label: 'Vos documents à déposer et à télécharger' },
  { icon: MessageSquare, label: "Vos échanges avec l'équipe de l'ADAC" },
]

const WelcomePanel = () => {
  const titleId = useId()

  return (
    <section className={styles.panel} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        Bienvenue sur le portail de formation de l&apos;ADAC
      </h2>
      <p className={styles.lead}>Un seul espace pour suivre vos formations, du début à la fin.</p>
      <ul className={styles.features}>
        {FEATURES.map(({ icon: Icon, label }) => (
          <li key={label} className={styles.feature}>
            <span className={styles.icon} aria-hidden="true">
              <Icon size={20} />
            </span>
            {label}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default WelcomePanel
