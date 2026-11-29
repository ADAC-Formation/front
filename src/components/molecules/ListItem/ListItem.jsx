import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import styles from "./ListItem.module.css";

// Ligne de liste cliquable (D70) : barre et libellé de catégorie (la couleur est fournie par l'appelant),
// badge de statut optionnel (en texte : la couleur ne porte jamais seule l'information), détails.
// Le lien porte le seul titre et couvre toute la ligne ; le chevron, décoratif, signale le détail.
const ListItem = ({ title, category, categoryColor, badge, details, to }) => (
  <li className={styles.item}>
    <div
      className={styles.categoryBar}
      style={{
        backgroundColor: categoryColor,
      }}
    />

    <div className={styles.content}>
      <div className={styles.labels}>
        {category && (
          <span
            className={styles.category}
            style={{
              "--category-color": categoryColor,
            }}
          >
            {/* NOTES-34 (A2) : la couleur choisie colore la pastille, jamais le texte (souvent illisible). */}
            <span className={styles.categoryDot} aria-hidden="true" />
            {category}
          </span>
        )}

        {badge && <span className={styles.badge}>{badge}</span>}
      </div>

      <h3 className={styles.title}>
        <Link to={to} className={styles.link}>
          {title}
        </Link>
      </h3>

      <div className={styles.details}>
        {details.map(({ icon: Icon, value }, index) => (
          <div key={index} className={styles.detail}>
            <Icon size={18} aria-hidden="true" />
            <span>{value}</span>
          </div>
        ))}
      </div>
    </div>

    <ChevronRight className={styles.chevron} size={20} aria-hidden="true" data-testid="list-chevron" />
  </li>
);

export default ListItem;
