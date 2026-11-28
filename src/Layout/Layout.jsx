import { useRef } from "react";
import { Outlet, useNavigation } from "react-router";
import { SiteHeader } from '../components/organisms/Header/Header';
import { SiteFooter } from '../components/organisms/Footer/Footer';
import Logo from '../components/atoms/Logo/Logo';
import MainMenu from '../components/organisms/MainMenu/MainMenu';
import { FeedbackButton } from '../features/feedback/components/FeedbackButton';
import styles from "./Layout.module.css"

// Région annoncée aux lecteurs d'écran pendant le téléchargement d'une page : le routeur garde
// l'ancienne page affichée tant que la nouvelle n'est pas arrivée. Présente en permanence, pour que
// l'ajout du texte soit annoncé de façon fiable.
const NavigationStatus = () => {
  const { state } = useNavigation();
  return (
    <div role="status" className={styles.srOnly}>
      {state === "loading" ? "Chargement de la page…" : ""}
    </div>
  );
};

// Lien d'évitement (RGAA 12.7) : premier élément atteint au clavier, visible au focus. Il donne le focus au
// contenu principal sans changer l'adresse (un « #contenu » ajouterait une entrée d'historique au routeur).
const SkipLink = ({ targetRef }) => (
  <a
    href="#contenu"
    className={styles.skipLink}
    onClick={(event) => {
      event.preventDefault();
      // `focus()` fait aussi défiler la page jusqu'au contenu.
      targetRef.current?.focus();
    }}
  >
    Aller au contenu
  </a>
);

const Layout = () => {
  const mainRef = useRef(null);
  return (
    <div className={styles.layout}>
        <SkipLink targetRef={mainRef} />
        {/* Menu de navigation principal en haut à gauche (RGAA 12.1), personne connectée seulement. */}
        <MainMenu />
        <Logo/>
        <SiteHeader/>
        <NavigationStatus />
        <main id="contenu" ref={mainRef} tabIndex={-1}>
            <Outlet />
        </main>
        <SiteFooter />
        {/* Bouton rond en bas à droite, chargée de formation et formateurs seulement (D67, suite). */}
        <FeedbackButton />
    </div>
  )
}

export default Layout
