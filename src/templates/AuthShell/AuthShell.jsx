import { PageShell } from "../PageShell/PageShell";
import styles from "./AuthShell.module.css";

const SHAPES = [styles.shape1, styles.shape2, styles.shape3, styles.shape4];

// Gabarit des pages publiques (connexion, activation, mot de passe oublié, réinitialisation, D72) :
// formulaire dans une carte, formes décoratives derrière (carrés arrondis du logo), panneau facultatif.
// Le panneau suit la carte dans le document (le h1 de la carte précède son h2) ; en deux colonnes,
// le CSS le place à gauche.
export function AuthShell({ children, aside }) {
  return (
    <PageShell center className={styles.shell}>
      <div className={styles.shapes} aria-hidden="true" data-testid="auth-shapes">
        {SHAPES.map((shape) => (
          <span key={shape} className={`${styles.shape} ${shape}`} />
        ))}
      </div>

      <div className={styles.layout}>
        <div className={styles.card} data-testid="auth-card">
          {children}
        </div>
        {aside && <div className={styles.aside}>{aside}</div>}
      </div>
    </PageShell>
  );
}
