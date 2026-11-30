import { createBrowserRouter } from "react-router";
import { lazyPage } from "./lazyPage";
import Root from "./Root";
import RouteError from "./RouteError";
import SessionLoader from "../features/auth/guards/SessionLoader";
import RequireAuth from "../features/auth/guards/RequireAuth";
import RequireRole from "../features/auth/guards/RequireRole";
import PublicOnly from "../features/auth/guards/PublicOnly";
import { MANAGEMENT_ROLES, ROLES } from "../utils/roles";

// Titre de chaque page (RGAA 8.6) : `handle.title`, affiché « <titre> – ADAC Formations » par `usePageTitle`.
const titled = (title) => ({ handle: { title } });

// Exportées pour pouvoir être testées avec un routeur en mémoire.
export const routes = [
  {
    path: "/",
    element: <Root />,
    // Premier affichage pendant le téléchargement des pages ; erreurs de route (chargement raté, adresse inconnue).
    HydrateFallback: SessionLoader,
    ErrorBoundary: RouteError,
    children: [
      // Publiques : connexion (réservée aux visiteurs), activation, mot de passe oublié.
      {
        element: <PublicOnly />,
        children: [{ path: "login", ...titled("Connexion"), ...lazyPage(() => import("../components/Pages/LoginPage/LoginPage")) }],
      },
      { path: "activation", ...titled("Activation du compte"), ...lazyPage(() => import("../features/auth/pages/ActivationPage")) },
      { path: "mot-de-passe-oublie", ...titled("Mot de passe oublié"), ...lazyPage(() => import("../features/auth/pages/ForgotPasswordPage")) },
      { path: "reinitialisation", ...titled("Réinitialisation du mot de passe"), ...lazyPage(() => import("../features/auth/pages/ResetPasswordPage")) },

      // Mentions légales et confidentialité : lisibles sans session (HU-S02).
      { path: "mentions-legales", ...titled("Mentions légales et confidentialité"), ...lazyPage(() => import("../features/legal/pages/LegalPage")) },

      // Tout le reste exige une session (D9).
      {
        element: <RequireAuth />,
        children: [
          { index: true, ...titled("Accueil"), ...lazyPage(() => import("../components/Pages/Home/HomeRoute")) },
          { path: "formations", ...titled("Formations"), ...lazyPage(() => import("../features/formations/pages/FormationListPage")) },
          { path: "formations/:formationId", ...titled("Détail de la formation"), ...lazyPage(() => import("../features/formations/pages/FormationDetailPage")) },
          { path: "plan-du-site", ...titled("Plan du site"), ...lazyPage(() => import("../components/Pages/SiteMapPage/SiteMapPage")) },
          { path: "profile", ...titled("Mon profil"), ...lazyPage(() => import("../features/profile/pages/ProfilePage")) },
          { path: "notifications", ...titled("Notifications"), ...lazyPage(() => import("../features/notifications/pages/NotificationsPage")) },
          { path: "messages", ...titled("Messages"), ...lazyPage(() => import("../features/messagerie/pages/MessagesPage")) },
          { path: "messages/:userId", ...titled("Conversation"), ...lazyPage(() => import("../features/messagerie/pages/MessagesPage")) },

          // Gestion : chargée de formation et formateurs.
          {
            element: <RequireRole roles={MANAGEMENT_ROLES} />,
            children: [
              { path: "admin/gestion", ...titled("Gestion"), ...lazyPage(() => import("../components/Pages/ManagementMenu/ManagementMenu")) },
              // Message groupé : « groupe » est une route statique, elle l'emporte sur `messages/:userId`.
              { path: "messages/groupe", ...titled("Message groupé"), ...lazyPage(() => import("../features/messagerie/pages/GroupMessagePage")) },
              { path: "admin/formations", ...titled("Gestion des formations"), ...lazyPage(() => import("../features/formations/pages/FormationListPage")) },
              // Comptes : consultation pour les deux rôles de gestion (D54).
              { path: "admin/formateurs", ...titled("Formateurs"), ...lazyPage(() => import("../features/accounts/pages/AccountListPage"), { kind: "formateurs" }) },
              { path: "admin/formateurs/:id", ...titled("Fiche du formateur"), ...lazyPage(() => import("../features/accounts/pages/AccountDetailPage"), { kind: "formateurs" }) },
              { path: "admin/stagiaires", ...titled("Stagiaires"), ...lazyPage(() => import("../features/accounts/pages/AccountListPage"), { kind: "stagiaires" }) },
              { path: "admin/stagiaires/:id", ...titled("Fiche du stagiaire"), ...lazyPage(() => import("../features/accounts/pages/AccountDetailPage"), { kind: "stagiaires" }) },
            ],
          },

          // « Mes documents » du formateur (NOTES-08, K1) : formateur seulement.
          {
            element: <RequireRole roles={[ROLES.ADMIN]} />,
            children: [
              { path: "mes-documents", ...titled("Mes documents"), ...lazyPage(() => import("../features/supports/pages/FormateurDocumentsPage")) },
            ],
          },

          // Création de formation et catégories : chargée de formation seulement.
          {
            element: <RequireRole roles={[ROLES.SUPER_ADMIN]} />,
            children: [
              { path: "formations/creer", ...titled("Créer une formation"), ...lazyPage(() => import("../features/formations/pages/FormationFormPage")) },
              { path: "formations/:formationId/modifier", ...titled("Modifier la formation"), ...lazyPage(() => import("../features/formations/pages/FormationFormPage")) },
              { path: "formations/importer", ...titled("Importer des formations"), ...lazyPage(() => import("../features/formations/pages/FormationImportPage")) },
              { path: "formations/categories", ...titled("Catégories de formation"), ...lazyPage(() => import("../features/categories/pages/CategoryManagementPage")) },
              // Catalogue des types de document (G19 à G32) : chargée de formation seulement.
              { path: "admin/documents", ...titled("Types de document"), ...lazyPage(() => import("../features/documentTypes/pages/DocumentTypeListPage")) },
              { path: "admin/documents/nouveau", ...titled("Nouveau type de document"), ...lazyPage(() => import("../features/documentTypes/pages/DocumentTypeFormPage")) },
              { path: "admin/documents/:id/modifier", ...titled("Modifier le type de document"), ...lazyPage(() => import("../features/documentTypes/pages/DocumentTypeFormPage")) },
              // Comptes : création et modification (D54). « nouveau » est déclaré avant « :id ».
              { path: "admin/formateurs/nouveau", ...titled("Créer un formateur"), ...lazyPage(() => import("../features/accounts/pages/AccountFormPage"), { kind: "formateurs" }) },
              { path: "admin/formateurs/:id/modifier", ...titled("Modifier le formateur"), ...lazyPage(() => import("../features/accounts/pages/AccountFormPage"), { kind: "formateurs" }) },
              { path: "admin/stagiaires/nouveau", ...titled("Créer un stagiaire"), ...lazyPage(() => import("../features/accounts/pages/AccountFormPage"), { kind: "stagiaires" }) },
              { path: "admin/stagiaires/:id/modifier", ...titled("Modifier le stagiaire"), ...lazyPage(() => import("../features/accounts/pages/AccountFormPage"), { kind: "stagiaires" }) },
              // Import Excel des comptes, formateurs et stagiaires (NOTES-09).
              { path: "admin/comptes/importer", ...titled("Importer des comptes"), ...lazyPage(() => import("../features/accounts/pages/AccountImportPage")) },
            ],
          },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
