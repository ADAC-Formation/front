import { List, Plus, Tags } from "lucide-react";
import { Link } from "react-router";
import styles from "./ManagementTiles.module.css";

// Lien vers une liste (consultation).
const ListLink = ({ label, path }) => (
  <Link to={path} className={styles.action}>
    <List size={24} />
    <span>{label}</span>
  </Link>
);

// `lists` (liste de { label, path }) remplace le lien de consultation unique (`listLabel` / `listPath`) quand
// une tuile mène à plusieurs listes (ex. « Profils » : stagiaires, formateurs). `manageLabel` / `managePath`
// restent en dessous.
const ManagementTile = ({
  label,
  icon,
  color,
  createLabel,
  listLabel,
  createPath,
  listPath,
  lists = [{ label: listLabel, path: listPath }],
  manageLabel,
  managePath,
}) => {
  return (
    <article
      className={styles.tile}
      style={{ "--tile-color": color }}
    >
      <div className={styles.icon}>
        {icon}
      </div>

      <h2 className={styles.title}>
        {label}
      </h2>

      <div className={styles.actions}>
        {createPath && (
          <Link to={createPath} className={styles.action}>
            <Plus size={24} />
            <span>{createLabel}</span>
          </Link>
        )}

        {lists.map((list) => (
          <ListLink key={list.path} {...list} />
        ))}

        {managePath && (
          <Link to={managePath} className={styles.action}>
            <Tags size={24} />
            <span>{manageLabel}</span>
          </Link>
        )}
      </div>
    </article>
  );
};

export default ManagementTile;
