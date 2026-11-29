import { PageShell } from "../PageShell/PageShell";
import styles from "./AuthShell.module.css";

const SHAPES = [styles.shape1, styles.shape2, styles.shape3, styles.shape4];

// Gabarit des pages publiques (connexion, activation, mot de passe oublié, réinitialisation, D72) :
// le contenu tel quel, centré, et derrière lui des formes décoratives (les carrés arrondis du logo).
export function AuthShell({ children }) {
  return (
    <PageShell center className={styles.shell}>
      <div className={styles.shapes} aria-hidden="true" data-testid="auth-shapes">
        {SHAPES.map((shape) => (
          <span key={shape} className={`${styles.shape} ${shape}`} />
        ))}
      </div>
      {children}
    </PageShell>
  );
}
