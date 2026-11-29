import { ChevronLeft, ChevronRight } from 'lucide-react'
import styles from './Pagination.module.css'

// Navigation « Précédent / Page X sur Y / Suivant » sous une liste paginée (F26). Rien n'est rendu
// quand tout tient sur une page.
const Pagination = ({ page, pageCount, onPageChange }) => {
  if (pageCount <= 1) return null

  return (
    <nav aria-label="Pagination" className={styles.pagination}>
      <div className={styles.row}>
        <button type="button" className={styles.button} onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
          <ChevronLeft size={18} aria-hidden="true" />
          Précédent
        </button>
        <p className={styles.status}>{`Page ${page} sur ${pageCount}`}</p>
        <button type="button" className={styles.button} onClick={() => onPageChange(page + 1)} disabled={page >= pageCount}>
          Suivant
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}

export default Pagination
