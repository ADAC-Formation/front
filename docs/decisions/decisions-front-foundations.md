# Décisions — fondations du front

## D1 — Principe directeur : s'aligner sur le back-end autant que possible
- Date : 2026-10-11
- **Décision** : en cas d'écart entre le front et le back (`dev`, `docs/tech.md`, `STORIES`, `DB_MODEL`, `DESIGN`), le front s'aligne sur le back, sauf raison documentée.
- **Pourquoi** : le back est quasi terminé (523 tests, 50 tickets) et appartient à Charlotte ; le front ne doit pas imposer de changements de contrat.
- **Alternatives écartées** : garder le front tel quel et demander des adaptations au back.
- Conséquences immédiates (à confirmer à la mise en œuvre) :
  - Auth : cookie HttpOnly `jwt`, `withCredentials: true`, session via `GET /auth/me`, aucun jeton en JS/localStorage ; `UserProvider` reconstruit autour de `/auth/me` ; `isAuthenticated` factice retiré de `ThemeProvider` ; 401 → vider l'état utilisateur et naviguer (pas de rechargement dur).
  - Rôles : `SUPER_ADMIN` / `ADMIN` (formateur) / `STAGIAIRE` (remplace ADMIN/FORMATEUR/STAGIAIRE de `utils/roles.js`).
  - Variable d'env : `VITE_API_URL`, avec `.env.example`.

## D2 — Design : on garde le thème actuel du front (exception à D1)
- **PRÉCISÉE le 2026-10-31 (D41)** : le design est une décision du front ; il est documenté dans `design-front.md` (même structure que `DESIGN.md`) et partagé avec Charlotte. Plus « à trancher avec le dev back ».
- Date : 2026-10-11
- **Décision** : conserver le thème actuel (Syne + Plus Jakarta Sans, tokens oklch, mode sombre / grand texte / contraste élevé). `DESIGN.md` du back (Manrope, `#cc3d34`, tuiles colorées, rayon 24px) n'est pas adopté pour l'instant. Mise à jour du 2026-11-27 (NOTES-16) : Sora remplace Syne pour les titres.
- **Pourquoi** : choix de Manon ; moins de retravail ; le point doit être tranché avec le dev back.
- **Alternatives écartées** : adopter `DESIGN.md` immédiatement ; attendre ADAC avant de construire.
- **À faire** : point inscrit dans `meeting-points-back.md` pour la prochaine réunion avec Charlotte. Construire avec des tokens CSS pour que le changement reste peu coûteux.

## D3 — Branche de base : `categorie`, en local seulement
- Date : 2026-10-11
- **Décision** : le nouveau travail part de `categorie` (`0102107`, la plus avancée : contient `main`, `formation`, `dev`). Branches de travail locales ; **aucun push** tant que Manon ne le demande pas.
- **Constat (lecture seule)** : la branche locale `API` pointe sur `6002deb` = `dev` ; elle n'a aucun commit propre, rien n'est perdu. Branche courante : `formation` (`d388b58`) avec 3 fichiers modifiés non commités (`package.json`/lock : ajout d'axios ; `ManagementMenu.jsx` : drapeaux `canCreate`) et `src/api/Axiosclient.js` non suivi. `Axiosclient.js` est à réécrire (D1).
- **Pourquoi** : éviter de fusionner/pousser sur l'organisation sans demande explicite ; `categorie` évite de refaire du travail déjà écrit.
- **Alternatives écartées** : fusionner `categorie` dans `dev`/`main` d'abord (PRs sur l'org) ; rester sur `formation`.
- **Mise en œuvre** : au moment de passer à `categorie`, vérifier qu'aucun conflit ne perd les modifications non commitées (sinon `git stash` d'abord).

## D4 — Tests : Vitest + Testing Library + MSW, avec chaque HU
- Date : 2026-10-11
- **Décision** : installer Vitest + Testing Library + MSW dans TICKET-008 ; les tests s'écrivent avec chaque HU. MSW simule l'API selon `tech.md` (cookie, codes d'erreur) pour travailler sans le back.
- **Pourquoi** : aligné sur `STACK.md` du back (D1) et sur le DoD ; le front n'a aucun test aujourd'hui.
- **Alternatives écartées** : tests ciblés sans MSW ; aucun test pour l'instant.

## D5 — Dockerfile et CI du front : laissés à Charlotte
- **RÉVISÉE le 2026-10-31** : on suit `INFRASTRUCTURE.md` §4 du back (spec de Charlotte). `Dockerfile`, `.dockerignore` et CI (lint/build + push `ghcr.io/adac-formation/front`) vivent dans CE repo, écrits d'après sa spec ; Charlotte garde le compose, nginx, le déploiement et le CD (TICKET-041). À confirmer avec elle (TICKET-010) : c'est bien le CI du front qui build et push l'image (le doc back est contradictoire L57 vs L66/L344). Texte d'origine conservé ci-dessous.
- Date : 2026-10-11
- **Décision** : Charlotte écrit le Dockerfile du front (node20 → nginx) et le pipeline CI/CD (image ghcr, déploiement). Le front fournit seulement les instructions de build : `npm ci && npm run build`, variable `VITE_API_URL` injectée au build, sortie `dist/`.
- **Pourquoi** : le déploiement et l'infrastructure appartiennent à Charlotte ; cohérent avec la règle « aucune action sur son périmètre ».
- **Alternatives écartées** : Manon écrit Dockerfile + CI lint/test/build ; Manon écrit tout y compris le push ghcr.
- **Conséquence** : TICKET-010 passe en point à coordonner (`meeting-points-back.md` #3). Un workflow CI de lint/test du front reste souhaitable côté front : à re-décider ultérieurement (non tranché ici).

## D6 — Ligne de coupe MoSCoW : proposition conservée
- Date : 2026-10-11
- **Décision** : Must = 008, 016, 017, 018, 043, 024 ; Should = 021, 025, 027, 028, 031, 035 ; Could = 032, 036, 044, 048, 049 (voir `plan-de-proyecto.md` §1.5). Ordre de coupe : Could d'abord.
- **Pourquoi** : auth + dashboard + liste/détail formations ouvrent tout le reste ; la proposition correspond au besoin ADAC.
- **Alternatives écartées** : promouvoir documents + messagerie en Must ; promouvoir la gestion des catégories en Must.
- Note : la création de formation exige `categoryId` (back) ; 048 reste Could, mais un sélecteur minimal est nécessaire pour 025 (Should).

## D7 — Suivi : tableau GitHub Project dans l'organisation (création différée)
- Date : 2026-10-11
- **Décision** : le suivi se fera dans un GitHub Project (Kanban + milestones) de `ADAC-Formation`, colonnes Backlog / Ready / In progress / In review / Done, une carte par HU (les 17 tickets front). **Rien n'est créé tant que Manon ne donne pas un go explicite** (action d'écriture sur l'organisation, partagée avec Charlotte).
- **Pourquoi** : aucun suivi n'existe ; les tickets du back sont des fichiers Markdown.
- **Alternatives écartées** : suivi local dans `docs/` seulement ; deadline donnée tout de suite (aucune date fournie : jalons restent `[NEEDS CLARIFICATION]`).
- **À faire** : prévenir Charlotte avant création (`meeting-points-back.md` #5). Le scope `gh` « project » n'est peut-être pas accordé : à vérifier au moment du go.

## D8 — Couche données : TanStack Query + axios
- Date : 2026-10-11
- **Décision** : `@tanstack/react-query` + axios (`withCredentials`) ; un hook par ressource (`useFormations`, `useNotifications`…) dans `src/api/`. Sondage des notifications via `refetchInterval` (30–60 s, `GET /notifications/unread`) ; invalidation des requêtes après chaque mutation.
- **Pourquoi** : cache, rechargement, états chargement/erreur et sondage sans code maison ; testable avec MSW (D4).
- **Alternatives écartées** : axios + hooks maison ; axios appelé directement dans les composants.
- Vérifier l'API de la version courante via Context7 avant d'écrire du code.

## D9 — Routes sans préfixe de rôle, avec gardes
- Date : 2026-10-11
- **Décision** : routes communes à tous les rôles (`/` tableau de bord à 4 tuiles, `/formations`, `/formations/:id`, `/messages`, `/notifications`, `/profil`, `/gestion/*`). Le rôle vient de `GET /auth/me`. `<RequireAuth>` protège tout sauf login/activation/mot de passe oublié ; `<RequireRole>` protège `/gestion/*` et les écrans réservés. L'UI s'adapte au rôle ; l'autorité reste le back (403/404).
- **Pourquoi** : s'aligne sur `USERFLOW` du back (même dashboard, 1re tuile différente) et sur D1 ; supprime la duplication `HomePage role="…"`.
- **Alternatives écartées** : garder `/admin`, `/formateur`, `/stagiaire` ; approche hybride.
- **Conséquence** : `utils/routeManager.jsx`, `ProtectedRoute.jsx` et les routes actuelles sont à réécrire ; liens morts de `ManagementMenu` à reprendre.

## D10 — RoleSwitcher supprimé ; rôles simulés par MSW
- Date : 2026-10-11
- **Décision** : supprimer `RoleSwitcher` et `dev-role` (localStorage). Le rôle réel vient uniquement de `/auth/me`. Pour travailler sans le back, des gestionnaires MSW renvoient un utilisateur configurable (SUPER_ADMIN / ADMIN / STAGIAIRE) choisi par un drapeau d'environnement de dev, jamais livré en production.
- **Pourquoi** : une seule source de vérité pour le rôle (D1, D9) ; évite un contournement des gardes.
- **Alternatives écartées** : le garder sous `import.meta.env.DEV` ; le supprimer sans simulation.

## D11 — Pages existantes : on garde les coques UI, on recâble champ par champ
- Date : 2026-10-11
- **Décision** : conserver mises en page et CSS de `FormationsPage`, `FormationDetails`, `CreateFormationPage`, `CategoryManagement` ; remplacer les données simulées par des hooks TanStack Query, en faisant correspondre chaque champ aux DTO (`FormationResponse`, `CategoryResponse`…). Supprimer `utils/simFormations.jsx` et `utils/categories.js` une fois recâblées. Les écarts sont consignés par ticket.
- **Pourquoi** : le travail visuel existe déjà ; D1 impose le contrat comme référence.
- **Alternatives écartées** : audit préalable page par page ; reconstruction depuis `USERFLOW`.

## D12 — Erreurs : gestion centralisée + erreurs en ligne dans les formulaires
- Date : 2026-10-11
- **Décision** : l'intercepteur axios normalise toute erreur en un `ApiError {status, message, details}`. 401 → vider la session et rediriger vers `/login` avec « session expirée » (sans rechargement dur) ; 403 / 404 → pages dédiées ; 400 / 409 / 429 → messages en ligne issus de `message` / `details` ; toast global uniquement pour réseau / 500. Le contenu d'erreur est rendu en texte.
- **Pourquoi** : cohérence et testabilité avec MSW ; le back renvoie déjà des messages en français.
- **Alternatives écartées** : try/catch par page ; afficher le `message` brut partout.
- Points d'attention : le 404 du back est volontaire (anti-sondage d'existence) ; `/auth/login` 401 ne doit pas déclencher la redirection de session.

## D13 — Formulaires : React Hook Form + validateurs écrits à la main
- Date : 2026-10-11
- **Décision** : `react-hook-form` ; validateurs en fonctions pures dans `src/utils/validation.js` (mot de passe 8–72 car. + 1 majuscule + 1 chiffre, `dateFin ≥ dateDebut`, couleur `#RRGGBB`, e-mail, types/taille de fichier ≤ 10 Mo pour pdf/jpg/jpeg/png/docx…) reflétant les contraintes du back ; le back reste l'autorité (erreurs 400 affichées, D12). Adapter `FormInput`/`FormField` existants.
- **Pourquoi** : une seule dépendance, alignée sur `STACK.md` du back ; les validateurs sont faciles à tester.
- **Alternatives écartées** : RHF + Zod ; champs contrôlés sans bibliothèque.

## D14 — Import Excel : UI sur le contrat provisoire, signalée comme risque
- Date : 2026-10-11
- **Décision** : construire l'envoi du fichier et le tableau d'erreurs (ligne / colonne) selon `tech.md`, avec un modèle téléchargeable conforme aux colonnes provisoires (A intitule … G formateur). Risque R10 maintenu ; reprise probable quand ADAC envoie le vrai fichier.
- **Pourquoi** : ne pas bloquer TICKET-025 ; le contrat côté back existe.
- **Alternatives écartées** : différer l'import ; attendre la confirmation d'ADAC/Charlotte.
- **À faire** : demander à ADAC le fichier réel (`meeting-points-back.md` #6).

## D15 — Accessibilité : cible WCAG 2.1 AA, `lang="fr"`, bascules conservées
- Date : 2026-10-11
- **Décision** : cible WCAG 2.1 AA ; parcours complets au clavier, champs étiquetés, focus visible, contraste vérifié dans les 3 thèmes (clair, sombre, contraste élevé), `aria-live` pour erreurs et notifications ; `lang="fr"` dans `index.html` ; contrôles `jest-axe` dans les tests de composants (D4). Les bascules mode sombre / grand texte / contraste élevé restent.
- **Pourquoi** : public associatif du social, exigences Qualiopi, et c'est déjà un point fort du front.
- **Alternatives écartées** : effort sans cible formelle ; attendre le besoin exprimé par ADAC.
- Contrainte de D2 : tokens CSS conservés pour que les contrastes restent vérifiables.

## D16 — Développement quotidien contre le vrai back en local
- Date : 2026-10-11
- **Décision** : `npm run dev` parle toujours au vrai back lancé en local (Postgres + Spring Boot, `http://localhost:8080/api`, CORS `http://localhost:5173`). MSW sert aux **tests automatiques** (D4) uniquement, plus au développement ; D10 est ajusté en conséquence (plus de drapeau de rôle simulé en dev ; les tests injectent le rôle via les gestionnaires MSW).
- **Pourquoi** : moins d'écarts entre simulation et contrat ; le back est déjà terminé.
- **Alternatives écartées** : MSW par défaut avec drapeau pour le vrai back ; attendre une API de dev partagée de Charlotte.
- **Point ouvert (voir D17)** : lancer le back crée des fichiers (`.env`, `target/`) — ne doit pas se faire dans `back-readonly`.

## D17 — Le back se lance depuis `back-readonly`, avec `.env` ignoré par git
- Date : 2026-10-11
- **Décision** : lancer le back directement depuis `back-readonly`. `.env`, `.env.local` et `target/` y sont déjà dans `.gitignore` du back → `git status` reste propre ; aucun fichier suivi n'est modifié, aucun commit, push désactivé.
- **Pourquoi** : un seul dossier, choix de Manon.
- **Alternatives écartées** : second clone `back-run` ; docker compose depuis le dossier.
- **Vérification obligatoire** : `git -C back-readonly status` doit rester vide après chaque lancement.
- **Constat (2026-10-11)** : Java, Maven, Docker et psql sont absents de cette machine (`java`/`mvn`/`docker`/`psql` introuvables). D16 est donc bloqué tant que la chaîne d'outils n'est pas installée.

## D18 — Docker Desktop + compose ; surcharge de dev gardée hors de `back-readonly`
- Date : 2026-10-11
- **Décision** : installer Docker Desktop uniquement ; lancer le back via le `docker-compose.yml` de `back-readonly` **complété par un fichier de surcharge extérieur** (ex. `ADAC/dev-compose/docker-compose.dev.yml`, passé avec `-f`), plus un `.env` ignoré par git.
- **Constat (lecture de `docker-compose.yml`)** : le compose du back est orienté production : `db` et `backend` n'exposent aucun port, `SPRING_PROFILES_ACTIVE=prod` (Swagger désactivé, cookie `Secure` forcé), et le service `frontend` tire `ghcr.io/adac-formation/front` (image non publiée) avec nginx sur le port 80. Tel quel, il n'offre donc pas d'API sur `localhost:8080`.
- **Surcharge prévue** : publier `backend` sur `8080`, profil `dev`, désactiver le service `frontend` (profil compose), garder `db` interne. Le front tourne en `npm run dev` sur `5173` (CORS déjà prévu).
- **Alternatives écartées** : JDK + Maven + PostgreSQL natifs ; retour à MSW seul.
- **Dépendances externes du back** : `MAIL_*` (codes d'activation / reset), `SUPABASE_*` (documents), `JWT_SECRET` → voir D19.

## D19 — Services externes locaux : comptes de dev personnels (Mailtrap + Supabase)
- Date : 2026-10-11
- **Décision** : Manon crée ses propres comptes gratuits Mailtrap (SMTP sandbox) et Supabase (projet + bucket `adac-documents` de dev). Identifiants uniquement dans le `.env` ignoré par git de `back-readonly` ; `JWT_SECRET` généré localement (`openssl rand -base64 48`). Jamais les services de production (Supabase/Brevo d'ADAC).
- **Pourquoi** : parcours complets testables (codes d'activation dans la boîte Mailtrap, envoi de documents) sans partager de secrets avec Charlotte.
- **Alternatives écartées** : réutiliser les identifiants de Charlotte ; ignorer e-mail et stockage en local.

## Constat — aucun SUPER_ADMIN initial dans le back
- Date : 2026-10-11 (lecture seule de `back-readonly`, branche `dev`)
- Les migrations Flyway V1–V5 ne créent aucun utilisateur (seulement les catégories) ; pas de `CommandLineRunner` ; la documentation ne décrit pas d'amorçage. Il n'y a pas d'inscription publique, et la création de comptes exige déjà d'être SUPER_ADMIN.
- Conséquence : un compte SUPER_ADMIN local doit être inséré à la main (SQL dans le conteneur Postgres) — et en production c'est un point à clarifier avec Charlotte.
- → ajouté à `meeting-points-back.md` (#7) ; décision locale : voir D20.

## D20 — Premier SUPER_ADMIN local : script SQL versionné dans `docs/dev/`
- Date : 2026-10-11
- **Décision** : `docs/dev/seed-local-admin.sql` insère un SUPER_ADMIN **local uniquement** (e-mail fictif, mot de passe BCrypt connu, `is_active = true`), exécuté avec `docker compose exec db psql`. Le script porte un avertissement « jamais en production » ; il sera écrit à la mise en œuvre (la colonne `password_hash` est en BCrypt, schéma dans `V1__init_schema.sql`).
- **Pourquoi** : reproductible et sans toucher au dépôt du back.
- **Alternatives écartées** : insertion manuelle non versionnée ; attendre un seed côté back.

## D21 — Notifications : sondage 45 s, en pause onglet masqué, rechargement au focus
- Date : 2026-10-11
- **Décision** : `GET /notifications/unread` toutes les 45 s (`refetchInterval`), `refetchIntervalInBackground: false`, `refetchOnWindowFocus: true` ; invalidation après envoi/lecture d'un message et après `read` / `read-all` / suppression. La cloche affiche `count` (vrai total, liste plafonnée à 50). Navigation : `entityType MESSAGE` → fil de l'utilisateur `entityId` ; `FORMATION` → page de la formation. `content` rendu en texte (constitution §4).
- **Pourquoi** : charge faible pour < 300 utilisateurs, badge à jour sans WebSocket (inexistant côté back).
- **Alternatives écartées** : sondage 30 s permanent ; 60 s + rechargement à la navigation.

## D22 — Messagerie : boîte à deux volets, lecture à l'affichage, fil ouvert sondé
- Date : 2026-10-11
- **Décision** : volet gauche = conversations (`GET /messages` : `lastMessage`, `unreadCount`) ; volet droit = fil (`GET /messages/{userId}`, ancien → récent). Ouvrir un fil marque ses messages entrants non lus comme lus (un `PATCH /messages/{id}/read` par message, en parallèle) ; fil ouvert rechargé toutes les 45 s (D21) ; nouveau message via sélecteur de destinataire limité selon le rôle (403/404 du back gérés, D12). Envoi groupé (TICKET-032) : aperçu `GET /messages/group/preview` avant envoi, filtres FORMATION / MISSING_DOCS / MANUAL selon le rôle.
- **Pourquoi** : reflète le modèle du back (fil = paire d'utilisateurs, lecture par message, sans temps réel).
- **Alternatives écartées** : liste + page de fil séparées ; mise en page adaptative deux volets / une page.
- **Point à trancher plus tard** : affichage sur petit écran (le volet unique s'impose en dessous d'un seuil) — `[NEEDS CLARIFICATION]`. Risque : fil sans pagination (peut grossir).

## D23 — Documents : validation côté client, téléchargement en blob, progression et erreurs claires
- Date : 2026-10-11
- **Décision** : pré-contrôle du type (pdf/jpg/jpeg/png/docx) et de la taille (≤ 10 Mo) pour un retour immédiat (D13) ; zone glisser-déposer avec progression d'envoi ; envoi multipart avec exactement un de `formationId` / `inscriptionId` selon le rôle ; téléchargement via `GET /documents/{id}/download` en blob (axios + URL d'objet, nom = `fileName`), **jamais** via `fileUrl` ; 400 (type/taille) et 502 (stockage) affichés en ligne ; suppression avec confirmation, visible selon rôle et propriétaire (SA : tout ; ADMIN : ses dépôts ; STAGIAIRE : jamais).
- **Pourquoi** : l'endpoint de téléchargement dépend du cookie et la vérification réelle est côté back (octets magiques).
- **Alternatives écartées** : champ fichier natif minimal ; ouverture dans un nouvel onglet via l'URL.

## D24 — Rôles d'équipe : Manon = Product Owner + facilitatrice ; Charlotte = référente technique
- Date : 2026-10-11
- **Décision** : Manon est Product Owner et facilite les points d'équipe ; Charlotte est référente technique (back, BD, déploiement). ADAC (Nathalie Bouvier, Laurie Balp) reste cliente et valide les flux et contenus. Pas de Scrum Master distinct.
- **Pourquoi** : équipe de deux bénévoles ; le plan de projet doit refléter qui décide réellement.
- **Alternatives écartées** : PO = Nathalie Bouvier sans Scrum Master ; rôles et dates fournis plus tard.
- **À confirmer avec Charlotte** (`meeting-points-back.md` #8) : elle n'a pas validé ce partage.

## D25 — Pas de date cible : on travaille par priorité
- Date : 2026-10-11
- **Décision** : aucune date fixe pour l'instant ; l'ordre de travail suit la ligne de coupe MoSCoW (D6). Les jalons et le cronograma restent `[NEEDS CLARIFICATION]` tant que la disponibilité hebdomadaire de Manon et la cible de mise en ligne d'ADAC ne sont pas connues.
- **Pourquoi** : projet bénévole, disponibilité non connue.
- **Alternatives écartées** : Must en 3 semaines ; front complet en 6 semaines.
- **À faire** : demander à ADAC une cible de mise en production (`meeting-points-back.md` #9).

## D26 — Pas de GitHub Actions côté front : script local `npm run check`
- **SUPERSÉE le 2026-10-31** par la révision de D5 : `.github/workflows/ci.yml` existe (lint + build [+ tests] + image ghcr). `npm run check` reste le garde-fou local avant commit.
- Date : 2026-10-11
- **Décision** : un script `npm run check` enchaîne lint + tests + build ; à lancer avant chaque commit. Aucun workflow `.github/` créé dans le front pour l'instant.
- **Pourquoi** : zéro impact sur l'organisation ; Charlotte porte déjà le CI/CD (D5).
- **Alternatives écartées** : `ci.yml` local prêt à pousser ; laisser le CI à Charlotte.
- **Risque accepté** : pas de barrière automatique à la fusion ; le bug de casse `Layout/layout` ne serait attrapé que sous Linux (corriger à la main, une vérification de casse peut s'ajouter au script).

## D27 — Flux Git du front : miroir du back (`feature/*` depuis `dev`, PR vers `dev`)
- **MODIFIÉE le 2026-10-31 (D43)** : une branche **par thème** comme le back (`feature/auth`…), une seule PR vers `dev` au dernier ticket de la branche — et non plus une branche par ticket.
- Date : 2026-10-11
- **Décision** : `main` ← `dev` ← `feature/ticket-NNN-<slug>` (ex. `feature/ticket-016-login`), une branche par ticket, PR vers `dev` quand Manon décide de pousser ; Conventional Commits en anglais (`feat(auth): …`).
- **Articulation avec D3** : `dev` est un ancêtre de `categorie` (avance rapide possible). Au démarrage, **localement uniquement**, avancer `dev` jusqu'à `categorie` (`git branch -f` / fast-forward, sans push), puis créer les branches `feature/*` depuis ce `dev` local. Rien n'est poussé sans demande explicite.
- **Pourquoi** : même flux que Charlotte, relecture et retour arrière faciles.
- **Alternatives écartées** : tronc simple vers `main` ; une longue branche unique.

## D28 — Responsive : desktop d'abord, utilisable sur tablette
- **MODIFIÉE le 2026-10-31 (D42)** : desktop d'abord, mais **responsive** avec une bonne UX tablette **et mobile** (plus de « téléphone = empilement de base »).
- Date : 2026-10-11
- **Décision** : conception pour le poste de travail (chargée de formation) ; utilisable sur tablette (≥ 768 px) ; téléphone = empilement de base sans optimisation poussée. La messagerie passe à un seul volet sous un seuil (liste → fil) pour rester lisible. Pas de test visuel multi-tailles obligatoire.
- **Pourquoi** : usage principal supposé = bureau ; choix de Manon. Les besoins mobiles réels des stagiaires ne sont pas confirmés.
- **Alternatives écartées** : mobile d'abord (≥ 360 px) ; attendre la réponse d'ADAC.
- **À vérifier avec ADAC** : comment les stagiaires se connectent (`meeting-points-back.md` #10) ; si majoritairement mobile, D28 est à revoir (risque d'écart avec WCAG 1.4.10 « reflow »).

## D29 — Projet secondaire : plus de jalons ni de cronograma ; tableau GitHub Project créé
- Date : 2026-10-11
- **Décision** : le front est un projet secondaire — **jalons, cronograma et horaire type du plan sont supprimés** (D25 clos). Go explicite de Manon donné : le tableau **« ADAC Portail — Front »** a été créé dans l'organisation (privé) : https://github.com/orgs/ADAC-Formation/projects/1.
- **Contenu** : colonnes Status Backlog / Ready / In progress / In review / Done (WIP conseillé : 2 en cours) ; champs `Priorité` (Must/Should/Could), `Ticket`, `Estimation (h)` ; 17 cartes **brouillons** (aucune issue créée dans les dépôts), TICKET-008 en Ready, les autres en Backlog.
- **Effets de bord limités** : projet privé de l'organisation seulement ; aucun lien vers un dépôt, aucune issue/PR, aucun changement dans `back`. Charlotte (membre de l'organisation) peut le voir selon les droits de l'organisation.
- **Alternatives écartées** : tableau local dans `docs/`.

## D30 — Definition of Done d'un ticket front
- Date : 2026-10-11
- **Décision** : une carte passe à Done quand : (1) `npm run check` est vert (lint + tests + build) ; (2) les tests du ticket existent, avec au moins un contrôle `jest-axe` par page ; (3) le parcours a été essayé à la main contre le vrai back local (D16) ; (4) toute décision ou écart de contrat est écrit dans `docs/` ; (5) le code est relu (auto-relecture ou `/code-review`) avant fusion dans `dev` ; (6) la carte du tableau est déplacée.
- **Pourquoi** : reflète D4, D15, D26 ; le passage manuel contre le vrai back attrape les écarts de contrat que MSW ne voit pas.
- **Alternatives écartées** : check + tests seulement ; check seulement.

## D31 — Vie privée côté front : empreinte minimale + page de confidentialité
- Date : 2026-10-11
- **Décision** : aucune donnée personnelle dans `localStorage` / `sessionStorage` (uniquement les préférences d'affichage : thème, taille de texte, contraste) ; aucun outil d'analyse ni traceur ; polices **auto-hébergées** (Syne, Plus Jakarta Sans) à la place de Google Fonts, qui expose l'adresse IP des visiteurs à un tiers (aujourd'hui `index.html` charge Syne depuis Google) ; aucune donnée personnelle dans la console ; une page statique « Confidentialité » dont le texte doit être fourni par ADAC `[NEEDS CLARIFICATION: texte de la page, durée de conservation confirmée]`.
- **Pourquoi** : public associatif, données de stagiaires ; limite le risque RGPD côté navigateur sans dépendre du back.
- **Alternatives écartées** : garder Google Fonts ; tout laisser au back et à ADAC.
- Conséquence : `UserProvider` ne doit plus écrire `userData` en localStorage (cohérent avec D1).

## D32 — Organisation du code : dossiers par fonctionnalité + composants partagés conservés
- Date : 2026-10-11
- **Décision** : `src/features/{auth,formations,categories,accounts,documents,messages,notifications,profile}/` contenant chacun hooks d'API (TanStack Query), composants, pages et tests ; les composants partagés restent dans `src/components/{atoms,molecules,organisms}` ; le dossier `Pages/Stagiaire/` et ses coques de 120–135 octets sont supprimés. Migration progressive, au fil des tickets (pas de refonte globale préalable).
- **Pourquoi** : un hook par ressource (D8) et des pages indépendantes du rôle (D9) s'accommodent mal d'un dossier `Pages/Stagiaire/`.
- **Alternatives écartées** : Atomic Design seul avec `Pages/` aplati ; décider au fil des tickets sans structure.
- Cohérence : `CLAUDE.md` à mettre à jour quand le premier dossier `features/` existe.

## D33 — Libellés de rôles : « Chargée de formation » / « Formateur » / « Stagiaire »
- Date : 2026-10-11
- **Décision** : `SUPER_ADMIN` s'affiche « Chargée de formation » (vocabulaire d'ADAC), `ADMIN` « Formateur », `STAGIAIRE` « Stagiaire » ; « Administrateur » disparaît de l'interface. Une table unique `roleLabels` (dans `utils/roles.js`) porte libellés, icônes et page d'accueil ; les identifiants restent ceux de l'API (D1).
- **Pourquoi** : ADMIN (formateur) et « Administrateur » prêtent à confusion ; le PRD du back nomme le SUPER_ADMIN « Chargée de Formation ».
- **Alternatives écartées** : garder « Administrateur » ; attendre ADAC.
- Variante inclusive « Chargé(e) de formation » possible si ADAC la préfère (même table).

## D34 — Changements de contrat du back : veille côté front + message de Charlotte
- Date : 2026-10-11
- **Décision** : avant chaque session de travail, mettre à jour `back-readonly` (`git fetch`/`pull`, lecture seule) et comparer `docs/tech.md` (et les DTO) avec la version précédente ; Charlotte prévient aussi Manon par message pour tout changement cassant. Un instantané daté du contrat est conservé dans `docs/api-contract-snapshot.md` (à créer) pour comparer.
- **Pourquoi** : aucun outil à installer dans l'organisation, et ça fonctionne même si elle oublie de prévenir.
- **Alternatives écartées** : issue GitHub étiquetée « contract » dans `front` ; discussion en réunion uniquement.

## D35 — Protection de branches : pas pour l'instant (risque accepté)
- Date : 2026-10-11
- **Décision** : aucune protection de branche sur `ADAC-Formation/front` ; on s'appuie sur la discipline (D27 : travail en `feature/*`, PR vers `dev`, jamais de commit direct sur `main`/`dev`). Aucun changement dans l'organisation.
- **Pourquoi** : projet secondaire à deux personnes, travail local tant que Manon ne pousse pas.
- **Alternatives écartées** : protéger `main` seule ; protéger `main` et `dev` comme le back.
- **À revoir** si un mauvais push se produit, ou quand Charlotte déploie depuis `main`.

## D36 — Plan §1.2 : « Objectif de livraison » (MoSCoW) à la place du « niveau cible »
- Date : 2026-10-11
- **Décision** : la section remplace le niveau d'enseignement (inexistant ici) par l'objectif réel : **Must** = portail utilisable (connexion, activation, mot de passe oublié, tableau de bord, formations) ; **Should** = les échanges au cœur du besoin d'ADAC (comptes, création/import, documents, messagerie, notifications) ; **Could** = finitions (messagerie groupée, profil, bascule e-mail, catégories). Règle de séquencement : authentification d'abord, puis par dépendance (D6).
- **Pourquoi** : le plan reflète un vrai projet, sans reste de la plantille scolaire.
- **Alternatives écartées** : supprimer la section ; la garder « sans objet ».

## D37 — Plan §1.3 et §8 : besoins exprimés par ADAC → tickets, livrables réels
- Date : 2026-10-11
- **Décision** : §1.3 devient le tableau « Besoin exprimé par ADAC (compte rendu du 06/07/2026) → ticket(s) → statut » ; §8 liste les vrais livrables (front fonctionnel contre l'API `dev`, `docs/`, et ce que Charlotte déploie).
- **Pourquoi** : traçabilité besoin → ticket, sans vocabulaire scolaire.
- **Alternatives écartées** : garder la plantille avec ses espaces réservés ; supprimer les deux sections.

## D38 — Plan §5.5–5.6 et §12 allégés ; rétrospective via `/retro`
- Date : 2026-10-11
- **Décision** : §5.5–5.6 réduits à l'essentiel (Manon tient le tableau, Charlotte le back/l'infra, pas de tableaux d'activités par personne) ; §12 renvoie à la compétence `/retro` et au dossier `~/Desktop/Retro/` après chaque bloc de travail, au lieu d'un modèle de rétro de sprint.
- **Pourquoi** : équipe de deux, projet secondaire ; moins de documents à maintenir, lien conservé avec la pratique de rétro de Manon.
- **Alternatives écartées** : garder les sections complètes ; supprimer §5.5–5.6 et §12.

## D39 — Critères d'acceptation : rédigés au démarrage de chaque ticket
- Date : 2026-10-11
- **Décision** : au début d'un ticket, lire l'histoire correspondante (`STORIES.md`) et `tech.md`, puis écrire ses critères (cas nominal + codes d'erreur) dans `docs/projet/spec.md` ; Manon les valide ; les tests en découlent (D4). Les critères des 4 tickets déjà détaillés dans le plan (016, 017, 018, 024) restent tels quels.
- **Pourquoi** : évite des critères périmés pour des tickets lointains, le back pouvant encore évoluer.
- **Alternatives écartées** : tout rédiger maintenant ; renvoyer vers `STORIES.md` sans copie.

## D40 — En cas de conflit entre documents du back, `tech.md` l'emporte
- Date : 2026-10-31
- **Décision** : `tech.md` est le contrat (« source de vérité entre le front et le back »). Quand `TICKETS`, `STORIES`, `USERFLOW`, `PRD` ou les fiches de tickets le contredisent, le front suit `tech.md`. Les conflits sont listés dans `points-pour-charlotte.md` §4, avec une colonne « Décision » que Manon tranche.
- **Pourquoi** : Charlotte indique que `tech.md` est le seul fichier que Manon doit lire ; les autres documents ont des écarts (14 relevés).
- **Alternatives écartées** : suivre les tickets ; trancher au cas par cas sans règle.

## D41 — Le design est une décision du front, documentée dans `design-front.md`
- Date : 2026-10-31
- **Décision** : on garde tout le design existant. `docs/design/design-front.md` (structure de `DESIGN.md`) décrit le design réellement implémenté et est partagé avec Charlotte. Précise D2.
- **Pourquoi** : le front possède les décisions de design ; le document évite que `DESIGN.md` du back soit pris pour la référence.
- **Alternatives écartées** : adopter `DESIGN.md` (Manrope, rayons 24/12/6).
- **Conséquence** : corriger les écarts listés dans `design-front.md` (CSS de `text-large` / `high-contrast`, variable `--color-accent`, polices auto-hébergées).

## D42 — Responsive : desktop d'abord, bonne UX tablette et mobile
- Date : 2026-10-31
- **Décision** : conception desktop d'abord, mais l'application est responsive avec une bonne UI/UX sur tablette (640–1023 px) et mobile (≤ 639 px) : cibles tactiles ≥ 44 px, messagerie à un volet sur petit écran, contenu sans défilement horizontal (WCAG 1.4.10).
- **Pourquoi** : le PRD demande « responsive » ; les appareils réels des stagiaires ne sont pas confirmés (`meeting-points-back.md` #10).
- **Alternatives écartées** : desktop seul + empilement de base (D28 d'origine).

## D43 — Git : une branche par thème, une seule PR au dernier ticket
- Date : 2026-10-31
- **Décision** : branches comme le back : `feature/setup`, `feature/auth`, `feature/users`, `feature/categories`, `feature/formations`, `feature/documents`, `feature/messagerie`, `feature/notifications`, `feature/dashboard` ; un commit par ticket ; une PR vers `dev` au dernier ticket de la branche. Toujours en local tant que Manon ne demande pas de push (D3). Modifie D27.
- **Pourquoi** : même flux que Charlotte (tickets du back).
- **Alternatives écartées** : `feature/ticket-NNN-slug` (D27 d'origine).

## D44 — Documentation du front entièrement en français
- Date : 2026-10-31
- **Décision** : tous les documents du front sont en français (`AGENTS.md` du back) ; commits, code et identifiants en anglais. `plan-de-proyecto.md` est traduit (le nom du fichier est conservé).
- **Pourquoi** : cohérence avec le back et avec ADAC.

## D45 — Image Docker : tags sémantiques et `curl`
- Date : 2026-10-31
- **Décision** : le CI pousse `X.Y.Z`, `X.Y` et `latest` sur un tag git `vX.Y.Z`, et `main` / `dev` + SHA sur push de branche (jamais uniquement `latest`, `INFRASTRUCTURE.md` §16). L'image installe `curl` pour le healthcheck du compose (§7). À confirmer avec Charlotte : `points-pour-charlotte.md` §2.2.

## D46 — Formateur : toutes les formations en lecture seule, « Mes formations » par défaut
- Date : 2026-10-31
- **Décision** : le front implémente ce comportement (PRD, USERFLOW, TICKET-024). `tech.md` prévoit « ADMIN = ses formations seulement » : **D46 l'emporte sur `tech.md` sur ce point** (exception à D40, décidée par Manon le 2026-10-31). Le front n'applique pas la restriction de `tech.md` ; la demande de changement correspondante reste adressée à Charlotte (`points-pour-charlotte.md` Q3) pour aligner le back.
- **Conséquence** : tant que le back n'est pas aligné, un ADMIN peut recevoir 404 sur une formation qui n'est pas la sienne ; le front doit gérer ce cas proprement (message clair, pas de plantage).

## D47 — Tableau de bord : Gestion / Messages / Notifications / Profil, puis Formations / Formateurs / Stagiaires
- Date : 2026-10-31
- **Décision** : niveau 1 commun à tous les rôles (le stagiaire voit « Mes formations » à la place de « Gestion ») ; sous « Gestion » : Formations, Formateurs, Stagiaires (+ Catégories pour la chargée de formation). Proposition à Charlotte pour corriger TICKET-043 (`points-pour-charlotte.md` Q4). Précise D9.

## D48 — Pré-contrôle des fichiers côté client : valeurs de TICKET-027
- Date : 2026-10-31
- **Décision** : types pdf, jpg/jpeg, png, docx ; taille ≤ 10 Mo ; le back reste l'autorité (erreurs 400 affichées). Liste exacte à confirmer avec Charlotte (Q5).

## D49 — SDD et tickets propres au front, comparés ensuite aux tickets de Charlotte
- Date : 2026-10-31
- **Décision** : le front écrit sa propre spec et ses propres tickets (y compris ce que les tickets du back n'ont pas : inscrire un stagiaire, modifier un utilisateur, document ciblé), puis les compare aux tickets 008–049 pour documenter les écarts.

## D50 — Documents partagés avec Charlotte
- Date : 2026-10-31
- **Décision** : `design-front.md` et `points-pour-charlotte.md` sont les deux documents à lui transmettre. `meeting-points-back.md` reste la liste vivante des points hors de ces documents.


## D51 — Fondations : erreurs API, 401 injecté et pile de tests
- Date : 2026-10-31
- **Décision** : (1) le client axios normalise toute erreur en `ApiError {status, message, details, isNetworkError}` (D12) ; (2) le 401 n'est pas géré par navigation dans le client : un handler est injecté via `setUnauthorizedHandler`, enregistré plus tard par le `UserProvider`/routeur (navigation SPA sans rechargement) ; `POST /auth/login` et `GET /auth/me` en sont exemptés ; (3) la lecture de `localStorage` dans l'ancien `UserProvider` est supprimée (contraire à D31, composant non monté) ; (4) en test, jsdom tourne sur l'origine `http://localhost:8080` (même origine que l'API de test) car jsdom applique CORS aux requêtes avec cookies ; (5) pas de retry TanStack Query sur 401/403/404, un seul sinon.
- **Pourquoi** : le client reste testable sans routeur ni dépendance circulaire ; les tests MSW restent fidèles au contrat de `tech.md`.
- **Alternatives écartées** : `window.location.href = '/login'` (rechargement dur, interdit par D12) ; erreurs axios brutes normalisées dans chaque hook.
- Change OpenSpec : `setup-front-foundations`.

## D52 — Authentification : session = requête `GET /auth/me`, gardes et bandeaux sans stockage
- Date : 2026-10-31
- **Décision** : (1) l'utilisateur courant est la requête TanStack Query `['auth','me']` (un 401 vaut « visiteur », pas une erreur) ; il n'y a **pas** de contexte React parallèle, `UserProvider` ne fait qu'enregistrer le handler 401 de D51 (session terminée → `/login` avec la notice « session expirée ») et doit vivre sous le routeur (`router/Root.jsx`) ; (2) à la déconnexion ou sur 401, le cache est vidé sauf la requête de session (`endSession`), pour qu'un utilisateur ne voie jamais les données du précédent ; (3) gardes `RequireAuth` / `RequireRole` / `PublicOnly` en routes de mise en page ; un rôle insuffisant affiche « Accès refusé » (pas de redirection) ; sur une erreur de `/auth/me` autre que 401 on affiche « Réessayer » plutôt que de rediriger (évite une boucle) ; (4) les bandeaux « Compte activé », « Mot de passe mis à jour » et « session expirée » passent par `location.state` : rien dans le stockage du navigateur (D31) ; (5) routes : `/admin`, `/formateur`, `/stagiaire` supprimées au profit de `/` ; `/admin/*` pour SUPER_ADMIN + ADMIN, création de formation et catégories pour SUPER_ADMIN seul (hypothèse : la liste des formations reste ouverte à tout rôle connecté, D46) ; le renommage en `/gestion/*` reste pour TICKET-043 ; (6) le champ de connexion est l'**e-mail** (`tech.md` l'emporte sur le plan qui disait « identifiant », D40) et le bouton de la coque reste « SE CONNECTER » (US-001 AC-01 dit « Commencer la session ») ; (7) `LoginPage` n'a plus de `<main>` propre (le Layout en fournit un) et un `<h1>` « Connexion » ; (8) `RoleSwitcher`, `dev-role`, le faux `isAuthenticated`/`toggleAuth`, `ProtectedRoute`, `routeManager` et l'ancien `UserProvider` sont supprimés ; `main.jsx` efface l'ancienne clé `dev-role`.
- **Pourquoi** : une seule source de vérité pour le rôle (D1, D9, D10), aucun état d'authentification côté navigateur (D31), parcours testables avec MSW (D4).
- **Alternatives écartées** : contexte React dupliquant la requête ; `sessionStorage` pour les bandeaux ; redirection vers `/login` sur un 403.
- Change OpenSpec : `auth-real-backend`. Critères des tickets : `docs/projet/spec.md`.

## D53 — Surcharge de dev du back versionnée dans le front (précise D18)
- Date : 2026-10-31
- **Décision** : `docs/dev/` contient `docker-compose.dev.yml` (profil `dev`, port 8080 publié, service `frontend` désactivé), `seed-local-admin.sql` (4 comptes fictifs, mot de passe de dev) et `README.md` (commandes). Seul le `.env` (secrets) reste hors des deux dépôts, dans `ADAC/dev-compose/.env`. Les comptes de test : `chargee.dev@adac.test` (SUPER_ADMIN), `formateur.dev@adac.test` (ADMIN), `stagiaire.dev@adac.test`, `inactif.dev@adac.test` (non activé), mot de passe `DevAdmin2026` — local uniquement.
- **Pourquoi** : la surcharge est reproductible et ne se perd pas ; `back-readonly` n'est jamais modifié (`git status` propre) et son compose, orienté production, n'a pas de parcours « développeuse front ».
- **Alternatives écartées** : tout hors dépôt (fragile) ; modifier le compose de Charlotte.

## D54 — Comptes : le formateur consulte en lecture seule, périmètre de `feature/users`
- Date : 2026-10-31
- **Décision** : (1) SUPER_ADMIN crée, modifie (`PUT`), suspend et réactive ; ADMIN consulte listes (comptes actifs renvoyés par le back) et détails sans aucune action — `tech.md` l'autorise en lecture, le ticket 021 ne le prévoyait pas ; (2) suspendre / réactiver suivent `tech.md` (`PATCH /users/{id}/deactivate|reactivate`), pas le ticket 021 (`PATCH /users/{id}` avec `isActive`), D40 ; (3) chemins conservés : `/admin/formateurs[/nouveau|/:id]`, `/admin/stagiaires[/nouveau|/:id]` (le renommage `/gestion/*` reste à TICKET-043) ; (4) le filtre « Suspendus » est côté client (l'API n'a que `?active=true`) ; (5) la création de stagiaire envoie `formationIds: []` ; (6) reportés : colonne formations et choix de formations (`feature/formations`), « Envoyer un message » (`feature/messagerie`), profil / `PATCH /users/me`, import Excel (D14).
- **Pourquoi** : livrer les comptes sans dépendre de fonctionnalités pas encore construites, en gardant `tech.md` comme contrat.
- **Alternatives écartées** : comptes réservés au SUPER_ADMIN (écart avec `tech.md`) ; pages dupliquées par rôle (une page paramétrée suffit).
- Change OpenSpec : `users-account-management`.

## D55 — Comptes : « Inactif » plutôt que « Suspendu » (précise D54)
- Date : 2026-10-31
- **Décision** : le front affiche « Inactif » pour tout compte `isActive: false` et propose le filtre « Inactifs » ; l'action « Suspendre » (avec confirmation) reste pour les comptes actifs, « Réactiver » pour les inactifs, et le `409` du back sur un compte jamais activé est affiché tel quel. Une demande de champ distinguant « jamais activé » et « suspendu » est adressée à Charlotte (`points-pour-charlotte.md` Q8).
- **Pourquoi** : constaté contre le vrai back local, un compte fraîchement créé a `isActive: false`, comme un compte suspendu ; l'appeler « Suspendu » serait faux et son bouton « Réactiver » échouerait.
- **Alternatives écartées** : garder « Suspendu » (trompeur) ; deviner l'état par un autre appel ; ajouter « Renvoyer le code » (le bouton apparaîtrait aussi pour un compte réellement suspendu).
- Change OpenSpec : `users-account-management`.

## D56 — Pages de comptes : même design que la page Formations
- Date : 2026-10-31
- **Décision** : les pages de comptes reprennent le gabarit de `FormationsPage` : contenu sous le logo (`padding-top` 180 px), lien « Retour », titre, texte d'introduction, bouton d'action orange doux, barre de recherche, « Organiser par : » (nom, prénom, e-mail), filtre de statut en pastilles colorées (restent des boutons radio accessibles), carte arrondie (30 px) contenant des lignes à barre de couleur (vert = actif, gris = inactif) ; formulaires dans une carte avec boutons « Annuler » / « Créer le compte » comme la création de formation. La recherche et le tri se font côté client sur la liste reçue.
- **Pourquoi** : cohérence visuelle du portail (D41, `docs/design/design-front.md`).
- **Alternatives écartées** : tableau seul (écart avec le reste du site) ; réutiliser `ListItem` (c'est un lien complet : impossible d'y mettre des boutons d'action valides).

## D59 — Pages chargées à la demande, avec budget de taille du fichier d'entrée
- Date : 2026-10-31
- **Avant** (`npm run build` sur `dev`, `3d04fd5`) : un seul fichier JS `index-*.js` = 470,64 kB (149,74 kB gzip) ; CSS 39,63 kB (7,06 kB gzip) ; `Logo-Dark.png` 230,22 kB, `Logo-Blanc.png` 69,86 kB. Cause : 22 imports statiques dans `src/router/router.jsx`, aucun `lazy`.
- **Décision** : (1) chaque page est chargée à la demande par `lazyPage(() => import(...))` dans `router.jsx` (`lazy` du routeur) ; `Root`, `Layout`, gardes, session, thème et client API restent dans le fichier d'entrée ; (2) « Chargement… » (`status`) au premier affichage (`HydrateFallback`) et « Chargement de la page… » lors d'un changement de page (`NavigationStatus` dans `Layout`) ; (3) un échec de chargement ou une adresse inconnue affiche `RouteError` en français, avec « Réessayer » (recharge l'application) ; (4) `GET /auth/me` part dès `main.jsx` (`prefetchSession`), sans attendre la page ; (5) `scripts/check-bundle.mjs` (dans `npm run check`, après le build) échoue si le fichier d'entrée dépasse `bundle-budget.json` (109 100 octets gzip = mesure + 10 %) ou si une page se retrouve dans l'entrée.
- **Après** (`npm run build`, même machine) : fichier d'entrée 309,57 kB / **100,21 kB gzip** (−34 % / −33 %) ; CSS d'entrée 6,08 kB ; 34 fichiers JS au total, 480,80 kB / 161,22 kB gzip (+2 % / +8 % : l'ensemble grossit un peu à cause des petits chunks). Ce que le navigateur télécharge réellement (entrée + chunks importés statiquement) : démarrage seul 389,12 kB / 125,97 kB gzip (−17 % / −16 % par rapport à « Avant ») ; `/login` 427,88 kB / 140,16 kB gzip (−9 % / −6 %) ; liste des comptes 399,25 kB / 130,43 kB gzip.
- **Constat honnête** : le gain sur `/login` est **inférieur à 20 %**. Tout ce qui se charge à la demande pèse peu (91,7 kB brut, dont 36,5 kB de React Hook Form) ; l'essentiel est dans React, React DOM, le routeur, TanStack Query, axios et, pour la connexion, React Hook Form (chunk `validation`, 13,1 kB gzip). Le découpage par route ne peut pas descendre sous ce socle. **Pistes non appliquées** : remplacer ou alléger une bibliothèque (à mesurer d'abord) ; charger les pages d'auth sans React Hook Form (changement de formulaires, non justifié pour 13 kB gzip) ; préchargement au survol pour masquer l'attente. Le budget protège le résultat obtenu, il ne promet pas davantage.
- **Pourquoi** : poser le découpage avant que les prochaines branches (documents, messagerie, notifications, tableau de bord) n'alourdissent l'entrée, et rendre toute régression visible dans `npm run check`.
- **Limite connue du budget** : il porte sur le fichier d'entrée seul. Déplacer du code de l'entrée vers un chunk importé statiquement par l'entrée le ferait baisser sans alléger le démarrage (aujourd'hui 3 chunks de ce type). À durcir (budget sur la fermeture de démarrage) si le cas se présente.
- **Alternatives écartées** : `React.lazy` + `Suspense` (le routeur gère déjà l'attente et l'erreur de route) ; exporter `Component` depuis chaque page (touche 20 fichiers) ; `manualChunks` / découpage « vendor » (hors périmètre, mesure d'abord) ; `loader` de route pour la session (changerait D52).
- Change OpenSpec : `route-code-splitting`.

## D57 — Gabarit de page unique : un seul `<main>`, un seul dégagement sous le logo (prolonge D56)
- Date : 2026-10-31
- **Décision** : `templates/PageShell` rend un `<div>` (le seul `<main>` est celui de `Layout`) et porte le dégagement sous le logo (`--page-top` = `calc(6rem + 180px)`, soit 276 px ; `calc(5rem + 180px)` sous 640 px), les marges latérales (2,5 / 1,5 / 1 rem) et la largeur de contenu 80 rem ; variante `center` pour l'accueil, le menu Gestion et l'authentification. Toutes les pages l'utilisent et ne redéfinissent ni dégagement ni conteneur. Un seul composant `BackButton` pour les « Retour », avec destination explicite : liste des formations → `/admin/gestion` pour les rôles de gestion, `/` pour le stagiaire (le menu Gestion lui est interdit) ; Catégories, Création et Détail de formation → `/formations` (ils ne suivent plus l'historique).
- **Pourquoi** : le logo est en `position: absolute`, donc chaque page compensait à sa façon (160, 180, 250 px, 6 rem…) et plusieurs rendaient un second `<main>` (WCAG 1.3.1 / 2.4.1). Constaté sur les pages de comptes (D56).
- **Alternatives écartées** : retirer le `<main>` de `Layout` (oublis, pages d'auth sans gabarit) ; garder `navigate(-1)` (faux sur un lien direct).
- Change OpenSpec : `ui-structure-cleanup`.

## D58 — Options d'affichage effectives et garde-fous CSS
- Date : 2026-10-31
- **Décision** : (1) `html.text-large` met la base à 125 % et toutes les tailles de police sont en `rem` ; (2) `html.high-contrast` et `html.dark.high-contrast` redéfinissent les jetons en hexadécimal (texte ≥ 7:1, bordures ≥ 3:1, anneau de focus) ; (3) nouveaux jetons `--color-on-yellow`, `--color-action` / `--color-on-action` (le visuel normal ne change pas) ; (4) anneau de focus global `:focus-visible` de 2 px (`--ring`), jamais de `outline: none` sans remplacement ; (5) tests Vitest qui lisent les feuilles de style : variables non définies, couleurs en dur hors `index.css`, `outline: none` sans remplacement, `font-size` en `px`, rapports de contraste.
- **Pourquoi** : « Grand texte » et « Contraste élevé » posaient une classe sans aucune règle ; le bouton principal utilisait une variable inexistante (`--color-accent`) ; plusieurs champs n'avaient plus d'indicateur de focus (WCAG 2.4.7, 1.4.4, 1.4.6).
- **Vérifié** (Chrome piloté contre le vrai back, 4 largeurs) : en contraste élevé, clair et sombre, plus aucun texte visible sous 7:1 sur Formations, comptes et création ; le texte des étiquettes de catégorie prend `--foreground` (la couleur reste sur la barre). En grand texte, pas de débordement à 1280 px ni sur les pages d'authentification.
- **Alternatives écartées** : corriger le contraste du blanc sur orange doux en mode normal (décision de design) ; un vrai parseur CSS pour les tests (règles volontairement simples).
- Change OpenSpec : `ui-structure-cleanup`.

## D60 — Menu d'accessibilité aligné sur celui du site ADAC
- Date : 2026-11-01
- **Décision** : le menu « Accessibilité » reprend les options du site `adac.asso.fr` : Augmenter / Diminuer le texte (paliers 100, 112, 125, 150 %, remplace le bascule normal/grand de D58), Niveau de gris, Haut contraste, Contraste négatif, Arrière-plan clair, Liens soulignés, Police lisible, Réinitialiser ; puis Plan de site (page interne `/plan-du-site`, entrées selon le rôle) et Retour d'expérience (lien externe vers `https://www.adac.asso.fr/contact-nouvelle-version/`). Chaque option est une classe sur `<html>` (`grayscale`, `high-contrast`, `negative-contrast`, `light-background`, `underline-links`, `readable-font`, `text-step-N`). Le mode sombre garde son bouton dédié, hors menu. Préférences d'affichage uniquement dans `localStorage` (D31) ; l'ancien `fontSize: "large"` est migré vers le palier 125 %.
- **Pourquoi** : cohérence avec le site de l'association et meilleure couverture WCAG 1.4.4 / 1.4.3 / 1.4.12 pour des stagiaires aux besoins variés.
- **Alternatives écartées** : intégrer le mode sombre au menu (recoupe « Contraste négatif »), garder deux tailles seulement, pointer le plan de site vers le site ADAC.
- Branche : `feature/accessibility`.

## D61 — Mise en page mobile : tuiles empilées, actions sans survol, en-tête et logo
- Date : 2026-11-01
- Change OpenSpec : `mobile-layout-fixes` (branche `feature/mobile-layout`).

### Avant (mesure du 2026-11-01, `dev` au commit `307ca9e`)
- **Protocole** : Chrome sans interface piloté par un script hors dépôt (`puppeteer-core`, aucune dépendance ajoutée), contre le vrai back local, session chargée de formation. Largeurs 320, 360, 390, 430, 600, 768, 850, 1024, 1100, 1280 et 1920 px, texte à 100 % puis 150 % (`text-step-3`). Pour chaque page (`/admin/gestion`, `/`) : largeur du texte de chaque libellé contre la largeur disponible dans la tuile, défilement horizontal, boîtes des boutons d'en-tête contre la zone visible du logo (rectangle des pixels non transparents de l'image).
- **Libellés coupés, Gestion, texte 100 %** : coupés de 320 à 850 px (« Formateurs » 205 px de texte pour 6 à 161 px disponibles), encore « Formateurs » à 1024 px (205 > 203) ; entiers à partir de 1100 px. À 150 % : coupés jusqu'à 1280 px.
- **Libellés coupés, accueil, texte 100 %** : coupés de 320 à 850 px (« Notifications » 112 à 125 px de texte pour 0 à 90 px), encore « Notifications » à 1024 px (125 > 118) ; entiers à partir de 1100 px. À 150 % : coupés jusqu'à 1280 px.
- **Chevauchement en-tête / logo** : un bouton recoupe la zone visible du logo à 320, 360, 390 et 430 px (1 à 2 boutons), à 100 % comme à 150 % ; à 150 % aussi à 600, 850, 1024 et 1100 px. Pas de défilement horizontal, sauf accueil à 150 % et 320 / 360 px. À 850 px et 100 % la boîte de l'en-tête (516–850 px) recoupe la zone visible du logo (290–560 px) mais aucun bouton ne la touche : la bande 800–910 px relevée au proposal tient à la boîte avec le libellé « Se déconnecter » ; à garder en tête pour la mesure « Après ».
- **Dégagement** : bas de la zone visible du logo à 251 px à partir de 1024 px (`--page-top` = 276 px, 260 px sous 640 px).

### Après (mesure du 2026-11-01, branche `feature/mobile-layout`, mêmes largeurs et mêmes paliers)
- **Résultat** : sur `/admin/gestion` et `/` (chargée de formation, 11 largeurs × 100 % et 150 % = 44 mesures) : 0 libellé coupé, 0 défilement horizontal, 0 bouton d'en-tête sur la zone visible du logo. Accueil en stagiaire (22 mesures) : idem. Gestion en formateur à 390, 768 et 1280 px, 100 % et 150 % : idem.
- **Logo** : sous 768 px il passe sous la rangée d'icônes et mesure `min(96vw, 420px)` (234 → 374 px à 390 px, ses 53 % visibles passent de 124 à 198 px) ; sa zone visible descend jusqu'à 205–254 px (100 %) et 241–290 px (150 %), sous le dégagement `--page-top` (260 px sous 640 px, 276 px au-delà à 100 % ; ×1,15 à 150 % : 300 / 324 px), donc le contenu n'est pas recouvert. Le seuil est 768 px et non 640 px : à 150 % de texte l'en-tête (260 px) touchait encore le logo de 640 à 689 px. À partir de 768 px : largeur `clamp(220px, 66vw, 580px)` (60 vw avant : 461 → 507 px à 768 px), zone visible jusqu'à 219–251 px. Plafond de 420 px sur téléphone : au-delà la zone visible dépasserait `--page-top`.
- **Écart avec la conception** : l'en-tête avec libellé fait 436 px à 150 % (et non 345 px estimés) ; à 1100 px il touchait encore le logo. Seuil du libellé porté de 1100 à **1150 px** (balayage 1000–1400 px × 100, 112, 125, 150 % : plus aucun chevauchement).
- **Interaction** (Gestion, 1280 px) : souris, 0/6 action visible au repos, le survol d'une tuile révèle les siennes ; Tab : chaque action focalisée est visible ; émulation tactile (390, 768 et 1280 px, `hover: none`) : 6/6 actions visibles, pas de défilement horizontal.
- **Accueil à 1280 et 1920 px** : groupe de tuiles de 720 px de large, identique à « Avant ».
- **Constat sur l'étiquette de tablette** : entre 640 et 1149 px l'en-tête n'a que les trois icônes ; le libellé « Se déconnecter » reste lu par les lecteurs d'écran. À valider par Manon (revue 7.2).
- **Décision annexe** : le formateur ne voit plus « Créer une nouvelle formation » dans le menu Gestion (D46, confirmé par Manon) ; la garde de la route `/formations/creer` n'a pas été vérifiée dans ce change.
- **Alternatives écartées** : voir `design.md` du change.

## D62 — Grands écrans : tuiles plus larges, titre de Gestion sous le logo (précise D61)
- Date : 2026-11-01
- **Décision** : le groupe de tuiles de l'accueil passe de 45 rem (720 px) à 60 rem (960 px) de large maximum ; la grille de Gestion prend toute la largeur du gabarit (80 rem = 1280 px, contre 1152 px : `min(1200px, 90%)` d'un parent déjà plafonné) ; le titre « Gestion » n'est plus centré verticalement (`justify-content: flex-start` sur la page) et se place sous le logo. `PageShell` et `--page-top` ne changent pas (D57).
- **Pourquoi** : sur un écran d'ordinateur portable (1440 px) l'accueil laissait 360 px de vide de chaque côté, et le titre de Gestion flottait à environ 120 px sous le logo. Retour de Manon pendant la revue de D61.
- **Mesuré** (Chrome piloté, vrai back) : groupe d'accueil de 960 px à 1280 et 1920 px ; matrice de 64 mesures de D61 inchangée (0 libellé coupé, 0 défilement horizontal, 0 chevauchement). Sous 1024 px rien ne bouge : le groupe est déjà limité par la fenêtre.
- **Alternatives écartées** : élargir `PageShell` (touche toutes les pages, D57) ; agrandir les tuiles en hauteur (le vide vertical sous les tuiles reste, il vient de la hauteur de l'écran).
- Change OpenSpec : `mobile-layout-fixes`.

## D63 — Logos en WebP et logo qui ne capte plus les clics (précise D61)
- Date : 2026-11-01
- **Décision** : `Logo-Blanc` et `Logo-Dark` passent de PNG à **WebP qualité 85** (même canevas de 1312 × 871, mêmes marges transparentes : les calculs de D61 en dépendent) ; le logo reçoit `pointer-events: none`.
- **Mesuré** : `Logo-Dark` 230 kB → 68 kB (−71 %), `Logo-Blanc` 70 kB → 26 kB (−63 %). Écart de couleur moyen 0,22 / 255 sur fond sombre et clair ; limites de la partie visible (seuils alpha 5, 20, 128) identiques au PNG. Seul le logo du thème actif est chargé : le gain du clair profite à tout le monde, celui du sombre aux utilisateurs du mode sombre.
- **Pourquoi** : le logo sombre embarque un halo blanc doux (45 % de pixels semi-transparents) qui rend le texte sombre lisible sur fond sombre ; c'est lui qui pèse. Le rectangle transparent de l'image (hauteur 0,66 × largeur) dépasse sur le contenu de la page, davantage depuis D61 sur téléphone, et pouvait recouvrir un bouton : constaté à 390 px (bouton « Réessayer » de l'accueil recouvert par l'image).
- **Vérifié** (Chrome piloté, vrai back, clair et sombre, 100 % et 150 %, 16 largeurs, accueil et Gestion : 128 mesures) : 0 défilement horizontal, 0 chevauchement de l'en-tête avec la partie solide du logo, 0 libellé coupé, 0 élément cliquable recouvert par l'image. La partie solide du logo reste au-dessus du début du contenu ; le halo du mode sombre le dépasse de 1 à 17 px selon la largeur (zone très faiblement opaque, sans effet sur le contenu).
- **Alternatives écartées** : PNG 256 couleurs (22 kB, mais le halo se fige en bandes visibles) ; WebP sans perte (104 kB) ; rogner les marges transparentes (change toutes les mesures de D61) ; réduire la définition (source déjà proche de 2 × la largeur maximale affichée).
- **Icône d'onglet** : `index.html` pointait vers `/Logo-Blanc.png`, un fichier absent de `public/` (l'icône ne s'affichait pas). Nouveau `public/favicon.png` (64 × 64) : les trois carrés colorés du logo, sans le « c » ni la signature, lisible à 32 px sur onglet clair et sombre. Les fichiers par défaut de Vite (`favicon.svg`, `icons.svg`), non utilisés, sont supprimés.

## D64 — Git : travail en solo, pas de PR, push direct sur `dev`
- Date : 2026-11-09
- **Décision** : Manon est seule sur le repo front. Plus de PR : une branche courte (ou `dev` directement) est fusionnée en avance rapide dans `dev`, puis `dev` est poussé, après `npm run check` vert. Une seule session Claude à la fois sur le dossier. Remplace la partie « une seule PR vers `dev` » de D27 et D43 ; Conventional Commits et une branche par thème restent.
- **Pourquoi** : une PR n'a pas de relecteur ; deux sessions sur le même dossier se sont mélangé des fichiers non terminés.
- **Alternatives écartées** : garder les PR sans relecteur ; un worktree par session (inutile avec une seule session).

## D65 — Mentions légales et confidentialité : page publique, pied de page sur toutes les pages (HU-S02, précise D31)
- Date : 2026-11-09
- **Décision** : une page `/mentions-legales` (`features/legal/`), **publique** (hors `RequireAuth`, lisible avant la connexion), qui réunit « Mentions légales » et « Confidentialité ». Un pied de page `SiteFooter` dans `Layout` (donc aussi sur la page de connexion) y mène. Le texte de la confidentialité reprend ce que fait réellement le front (D31) : cookie de session HttpOnly, préférences d'affichage sans donnée personnelle, aucun outil d'analyse, polices hébergées.
- **Informations de l'ADAC** : adresse, e-mail et téléphone viennent du site de l'ADAC. SIRET, numéro de déclaration d'activité, directeur de la publication, hébergeur et durée de conservation **ne sont nulles part** : ils sont `null` dans `features/legal/legalInfo.js` et la page affiche « À renseigner par l'ADAC » à leur place. Les renseigner dans ce seul fichier suffit. Rien n'est inventé. **Complété le 2026-11-28** (NOTES-04, `decisions-profil.md` P7) : contenu RGPD complet dans « Confidentialité », avec `privacyContact` et `legalBasis` à `null` eux aussi.
- **Pourquoi** : une page qui affiche de fausses informations légales est pire qu'une page qui dit ce qui manque. La page n'a pas de « Retour » vers l'historique mais vers `/` (qui renvoie un visiteur vers la connexion).
- **Reste à faire** : l'ADAC fournit les cinq valeurs ci-dessus (carte HU-S02, tâche [ADAC]) ; vérifier avec Charlotte l'hébergeur et ce qui est conservé côté back.

## D66 — Le back devient modifiable par Manon, sur branche, avec un journal pour Charlotte (remplace la règle « lecture seule »)
- Date : 2026-11-19
- **Décision** : après un échange avec Charlotte, Manon peut modifier le back (`back-readonly`, clone de `ADAC-Formation/back`) pour ce dont le front a besoin, sans attendre. Règle générale, pas une exception. Chaque changement : sur une branche de travail créée depuis `origin/dev` (jamais sur `dev`), un commit par changement, règles propres au back respectées (`AGENTS.md`, `CLAUDE.md`, `docs/BACKEND_WORKFLOW.md`, TDD), et consigné dans `docs/charlotte/changements-back.md` ; `tech.md` mis à jour dans la même branche quand le contrat change. Rien n'est poussé, aucune PR ni appel `gh`/API en écriture n'est fait sans demande explicite de Manon (l'URL de push du clone reste désactivée jusqu'à ce qu'elle la réactive).
- **Mis de côté, à décider avec Manon (et peut-être Charlotte), cas par cas** : (1) changement de contrat sur qui voit ou fait quoi (rôles, permissions, visibilité : Q3, Q8.2…) ; (2) ce que l'utilisateur voit (parcours, messages, contenu des notifications, données affichées) ; (3) schéma de base, migrations, Docker, nginx, CI/CD, `.env`, déploiement ; (4) changement qui casse un endpoint existant. Ces cas restent écrits dans `points-pour-charlotte.md`, rien n'est codé avant l'accord de Manon.
- **Pourquoi** : attendre les merges de Charlotte ralentit le front (Q1, Q8.3, Q14, Q15, `.xlsx`… en attente depuis le 2026-11-09) ; un journal unique lui laisse une relecture simple avant de merger, et les décisions de fond restent discutées.
- **Alternatives écartées** : garder la lecture seule et tout demander à Charlotte ; un clone séparé réservé aux modifications (le compose, `dev-compose` et les docs pointent déjà vers `back-readonly`) ; pousser directement sur `dev` du back (c'est le dépôt de Charlotte, elle relit avant de merger).
- **Conséquences** : D16–D18 et `docs/dev/README.md` disaient que `git -C back-readonly status` doit rester propre : cela vaut maintenant pour `dev` ; sur une branche de travail, il ne montre que les changements voulus. Le nom `back-readonly` est gardé pour ne pas casser les chemins.

## D67 — En-tête repliable en bulle au défilement (NOTES-35, regroupe NOTES-31 et NOTES-32 ; précise D61)
- **Date** : 2026-11-27 · retour de Manon (capture : les icônes et « Chargée Dev » passaient sur la messagerie au défilement). Branche `feature/header-bubble`, issue #106.
- **Décision** :
  - **Ordinateur (≥ 1024 px)** : l'en-tête reste fixé en haut à droite. En haut de page, la rangée (déconnexion, cloche, mode sombre, accessibilité) sur **un seul fond plein arrondi** (NOTES-32). Dès que la page a défilé de 80 px, la rangée se rassemble dans une **bulle ≡** tout à droite, qui porte la pastille des notifications non lues (nom accessible : « Menu de l'en-tête, N notifications non lues »). Un clic sur la bulle déroule la même rangée vers la gauche ; elle se replie sur ✕, Échap (focus rendu à la bulle) ou un clic ailleurs, et reste déroulée pendant le défilement. Revenir en haut de page la déroule et retire la bulle.
  - **Téléphone et tablette (< 1024 px)** : pas de bulle ; l'en-tête est en `position: absolute` et défile avec la page. La disposition de D61 en haut de page est inchangée.
  - **« Se déconnecter » (NOTES-31)** : icône seule ; le libellé se déplie au focus clavier et au survol, à partir de 640 px, le survol seulement sur un appareil qui sait survoler. Remplace le seuil de 1150 px de D61. Mesuré : à 390 px il sortait de l'écran ; avec le nom encore dans la rangée, le fond plein déplié recouvrait le haut du logo jusqu'à 1250 px (seuil provisoire de 1300 px), plus aucun chevauchement une fois le nom parti. Le nom accessible ne change pas.
  - **Accessibilité** : la bulle est un bouton (`aria-expanded`, `aria-controls` vers la rangée) ; la rangée repliée est `inert` et masquée (`visibility`), jamais en `display: none`. Échap ferme d'abord un panneau ouvert depuis la rangée (cloche, accessibilité), puis la rangée. La rangée reste déroulée tant que le focus y est : une boîte ouverte depuis elle ne devient jamais inerte. Aucune transition avec `prefers-reduced-motion: reduce`.
  - **Suite, même jour (choix de Manon)** : le **nom et le rôle** quittent l'en-tête pour une **salutation sur l'accueil** (`h1` « Bonjour <prénom> », rôle dessous ; l'accueil n'avait pas de titre). **« Envoyer un retour »** quitte la rangée pour un **bouton rond fixé en bas à droite** de la fenêtre (chargée de formation et formateurs, comme avant), libellé déplié au focus et au survol (appareil qui survole), `z-index` au-dessus de l'en-tête car sa boîte de dialogue est rendue dedans ; le remerciement s'affiche au-dessus du bouton. Sous 640 px, le pied de page garde 5 rem sous son lien, que le bouton recouvrait. Le composant `CurrentUser` est supprimé (le profil reste accessible par la tuile « Profil »).
- **Pourquoi** : l'en-tête fixe n'avait pas de fond et recouvrait le contenu. Une bulle garde les commandes à portée sur ordinateur sans rien masquer ; sur téléphone et tablette, l'en-tête qui défile avec la page suffit (choix de Manon).
- **Vérifié** (Chrome piloté par Playwright, vrai back local, `/messages`, clair et sombre, 1440, 1024, 1023 et 390 px, plus animation réduite) : bulle seulement à partir de 1024 px ; repli, déroulé, Échap, clic ailleurs et retour en haut conformes ; panneau des notifications ouvert depuis la bulle, Échap ne ferme que lui ; aucun défilement horizontal à 390 px ; transition de 0 s en animation réduite. Balayage 1000–1500 px × zooms 100, 125 et 150 %, « Se déconnecter » survolé : aucun chevauchement de la rangée avec l'encre du logo. Suite : accueil à 1440, 1024 (sombre) et 390 px, salutation sans chevauchement de l'en-tête ; bas de `/messages` : le bouton rond ne recouvre aucun lien ni contrôle à 1440, 1024 et 390 px ; sa boîte de dialogue passe au premier plan ; libellé « Se déconnecter » déplié de 640 à 900 px sans défilement horizontal.
- **Alternatives écartées** : en-tête qui défile avec la page sur ordinateur aussi (simple, mais les commandes disparaissent dès qu'on descend) ; menu vertical avec libellés dans la bulle (lisible, mais différent de la rangée du haut) ; menu « compte » regroupant profil, retour et déconnexion (désencombrement plus fort, NOTES-31 n'aurait plus de sens) ; bulle aussi sur téléphone.

## D68 — Audit d'accessibilité WCAG 2.2 AA de toutes les pages (NOTES-34, #105 ; précise D15)
- **Date** : 2026-11-28 · réunion du 27/11. Branche `feature/a11y-audit`.
- **Audit** : axe-core 4.14 (règles WCAG 2.0, 2.1, 2.2 A/AA et bonnes pratiques) sur le vrai back local, Chrome piloté par Playwright : 5 pages publiques et toutes les routes des trois rôles (52 pages × clair, sombre, contraste élevé = 156 passages), plus le calcul des jetons de couleur par thème (axe ne mesure ni les bordures ni l'anneau de focus, WCAG 1.4.11). Constat : 138 éléments de texte sous 4.5:1 sur 13 pages, une zone de défilement inatteignable au clavier, bord des champs à 1.2:1, et le mode « fond clair » en sombre presque sans anneau de focus.
- **Décisions** (Manon pour A1, A2, A3 et le lint ; les autres suivent la règle) :
  - **A1 — Boutons d'action orange** : texte toujours sombre (`--color-on-action: var(--color-on-yellow)`), 7.4:1, comme le mode sombre le faisait déjà ; le texte clair du mode clair était à 2:1. L'orange de marque ne change pas.
  - **A2 — Catégories** : le nom est dans la couleur du texte, précédé d'une pastille dans la couleur de la catégorie (`ListItem`, comme la fiche d'une formation) ; la couleur choisie librement par la chargée de formation n'écrit plus jamais de texte (jaune sur blanc 1.7:1, bleu nuit sur sombre 1.0:1). La barre colorée de la carte reste.
  - **A3 — Bord des champs** : nouveau jeton `--input` (≥ 3:1 sur le fond, la carte et `--muted`) pour les champs, listes déroulantes et recherches ; les cartes et séparateurs gardent `--border` (décoratif, exempté). Mesuré dans le navigateur : 23 champs sur 7 pages, 3.28:1 au plus faible.
  - **A4 — Statut « Actif »** : jeton `--color-status-active` par thème (5.3:1 en clair et en sombre, ≥ 7:1 en contraste élevé) ; `#439224` n'atteignait que 2.9 à 3.9:1.
  - **A5 — Liens sans style propre** : `a { color: inherit }` ; le bleu du navigateur tombait à 1.2:1 en mode sombre (profil, formations d'un stagiaire).
  - **A6 — « Fond clair » en mode sombre** : `--muted`, `--ring`, `--input` et `--color-status-active` du mode clair ; l'anneau de focus jaune sur blanc était à 1.4:1.
  - **A7 — Fil de conversation** : la liste défilante `ol` est focalisable (`tabIndex={0}`, WCAG 2.1.1), comme la liste des destinataires du message groupé.
  - **Lint** : `eslint-plugin-jsx-a11y` (règles recommandées) sur le code de l'application, pas sur les tests, dans `npm run check`. Le plugin (6.10.2) ne déclare pas encore ESLint 10 : `overrides` de `package.json` lui fait accepter la version du projet, pour ce seul plugin (essayé : il s'exécute sans erreur ; `npm ci` passe). Quatre exceptions commentées : Échap et piège du focus des trois boîtes de dialogue, liste défilante de `RecipientPreview`. **À retirer** quand le plugin déclarera ESLint 10.
- **Garde-fous** : `src/test/a11y-contrast.test.js` convertit les jetons oklch en sRGB et vérifie, pour six thèmes (clair, sombre, fond clair, sombre + fond clair, contraste élevé clair et sombre), texte ≥ 4.5:1 et contours ≥ 3:1 ; il vérifie aussi que chaque champ a son bord en `--input`.
- **Après** : les 156 passages ne relèvent plus aucune violation WCAG. Reste une bonne pratique non WCAG (`region`) : le logo est hors des repères (`header`, `main`, `footer`), parce que `Layout` le positionne à part ; le déplacer touche la mise en page de D61 et D67, laissé de côté.
- **Hors audit automatique** : états de survol, menus et boîtes ouverts, messages d'erreur ; à revoir au besoin à la main (Lighthouse ou axe DevTools).

## D69 — Corrections RGAA : titres, lien d'évitement, menu principal, champs obligatoires (précise D68)
- **Date** : 2026-11-28. Branche `feature/rgaa-fixes`. Source : `docs/accessibilite/audit-rgaa-2026-11-28.md` (7 non-conformités ; la 8e, 11.1, était un faux positif).
- **Titres de page (8.6)** : chaque route déclare `handle.title` (router.jsx) ; `usePageTitle` affiche « <titre> – ADAC Formations » (`Root`, et l'écran d'erreur : « Page introuvable », « Erreur de chargement »). Un test vérifie qu'aucune route de page n'en manque et qu'aucun titre n'est répété.
- **Lien d'évitement (12.7)** : « Aller au contenu », premier élément du gabarit, hors de l'écran jusqu'au focus ; il donne le focus à `main#contenu` (`tabIndex=-1`) sans changer l'adresse (pas de `#contenu` dans l'historique du routeur).
- **Menu principal (12.1, choix de Manon)** : `organisms/MainMenu`, `nav` « Menu principal » en haut à gauche, personne connectée seulement. Bouton rond (≡, ✕ ouvert) en miroir de la bulle de l'en-tête (D67) : fixé dès 1024 px, il défile avec la page au-dessous ; le mot « Menu » n'est affiché qu'à partir de 1024 px (entre 768 et 1023 px il chevaucherait le logo) et reste le nom accessible. Panneau : Accueil, Formations, Messages, Notifications, Profil, et Gestion pour la chargée de formation et les formateurs ; page en cours en `aria-current="page"` (gras + filet orange, jamais la couleur seule). Fermeture : Échap (focus rendu au bouton), clic ailleurs, changement de page. Ordre au clavier : lien d'évitement, menu, en-tête, contenu.
- **Champs obligatoires (11.10, choix de Manon)** : chaque champ dit « (obligatoire) » ou « (facultatif) » à côté de son étiquette (`FormField` ; légende de `CheckboxPicker` via `necessity`). La mention est hors du `label` et masquée aux lecteurs d'écran, qui entendent l'attribut `required` : les noms accessibles ne changent pas. Les filtres et recherches de liste ne portent pas de mention (ce ne sont pas des saisies). `src/test/required-fields.test.js` fixe la valeur attendue de chaque champ.
- **Affichage (10.4, 10.11)** : barre d'outils de la liste des formations et détails des cartes à la ligne à toutes les largeurs (texte à 200 % sur grand écran) ; mais pas en colonne sur téléphone, où `flex-wrap: wrap` dimensionnait les champs à leur contenu (486 px sur 390 px, régression vue au passage visuel du menu).
- **E-mail invalide (11.11)** : « L'adresse e-mail n'est pas valide (exemple : nom@exemple.fr). »
- **Reste** : critère 8.2 (validateur W3C local) et test au lecteur d'écran (`docs/accessibilite/test-lecteur-ecran.md`) avant de déclarer le portail totalement conforme ; page « Accessibilité » et mention en pied de page, si l'ADAC publie la déclaration.
- **Alternatives écartées** : liens toujours visibles en haut à gauche (concurrence avec le logo, D61/D67) ; mention dans l'étiquette elle-même (change tous les noms accessibles) ; « (facultatif) » seul avec une phrase en tête de formulaire.

## D70 — Lignes de liste : chevron discret, lien sur le titre (NOTES-33, #104)
- **Date** : 2026-11-29 · réunion du 27/11 (« revoir le bouton rond noir à flèche blanche »). Branche `feature/list-chevron`. Choix de Manon parmi trois propositions.
- **Constat** : le rond noir « → » n'existait que sur la liste des formations (`ListItem`) ; les lignes de comptes (`AccountRow`) n'avaient rien. Positionné en absolu, il recouvrait la catégorie et le titre à 390 px (WCAG 1.4.10). Il ressemblait à un bouton distinct alors que toute la carte est le lien, et pesait plus que le titre (disque blanc en mode sombre). Le lien d'une formation avait pour nom accessible toute la carte (catégorie, titre, dates, formateur, modalité, inscrits).
- **Décision** : (1) un chevron `ChevronRight` de lucide, décoratif (`aria-hidden`), dans une colonne à droite de la ligne, **dans le flux** (jamais par-dessus le texte) ; (2) `--muted-foreground` au repos, `--foreground` au survol de la ligne et au focus clavier du lien, avec un décalage de 2 px **seulement** sans « réduire les animations » ; pas l'orange d'action, trop pâle sur fond clair (A1) pour signaler un état (WCAG 1.4.11) ; (3) même ligne partout : le lien est sur le titre (`h3`, sous le `h2` de la carte), étendu à toute la ligne par `::after` comme `AccountRow` ; un seul arrêt de tabulation, le lecteur d'écran n'entend que le titre ; la liste des formations devient une `ul` de `li` ; (4) appliqué aux formations (`ListItem`) et aux comptes stagiaires et formateurs (`AccountRow`, chevron après les boutons d'action ; sur téléphone, les boutons passent sous la ligne et le chevron reste en haut à droite).
- **Pourquoi** : le chevron sur une ligne cliquable est le signal habituel de « voir le détail », avec moins d'encre que le rond noir ; la demande était un accès « clair ».
- **Alternatives écartées** : « Voir le détail › » en texte (répété sur chaque ligne, ressemble à un second bouton à côté de « Suspendre ») ; rond conservé mais en contour (garde l'allure d'un bouton distinct). La messagerie n'a pas de chevron : sur ordinateur, le fil s'ouvre dans le volet voisin, pas sur une autre page.
- **Constaté au passage manuel** : sous 800 px, la barre de catégorie des formations n'était plus visible (ligne en `align-items: flex-start`, barre vide à 0 px de haut, défaut antérieur). Corrigé par `align-self: stretch`, protégé par un test de feuille de style.

## D71 — Logo recadré sur son dessin, taille pilotée par un jeton (NOTES-01, #71 ; précise D61 et D63)
- **Date** : 2026-11-29. Branche `feature/logo-crop`. Demande de Manon (« faire ce qui est possible maintenant ») après les maquettes de NOTES-14 (#85).
- **Constat** : le dessin du logo n'occupait que 699 × 374 px d'une image de 1312 × 871 (23 %). La page réservait 700 px de large pour un logo visible de 373 px, avec ≈ 100 px vides au-dessus ; tout le dégagement de D61 était calculé sur ces marges. Le dessin source ne fait que ≈ 700 px de large : au-delà de ≈ 350 px, un écran haute densité l'agrandit (bords flous). Le logo sombre embarque un fond blanc et un halo (texte sombre lisible sur fond sombre), déjà coupés en haut dans le fichier source.
- **Décision** : (1) `Logo-Blanc.webp` recadré sur son dessin (699 × 375, 23 Ko) ; `Logo-Dark.webp` recadré sur tout son halo (1105 × 758, 49 Ko), bords gauche, droit et bas fondus sur 48 px pour qu'aucune couture ne se voie où le halo est coupé (alpha avec perte, comme les fichiers d'origine ; outil : `sharp` hors dépôt, aucune dépendance ajoutée) ; (2) deux jetons dans `index.css` : `--logo-width: clamp(240px, 36vw, 480px)` (largeur du dessin, en px : une image ne suit pas « Grand texte ») et `--logo-top` (1,75rem ; sous 1024 px `var(--header-row)`) ; `--page-top` se calcule à partir d'eux (`--logo-top + --logo-width × 375 / 699 + marge`) au lieu de valeurs fixes par largeur ; `--logo-space`, inutilisé, est retiré ; (3) le logo sombre (classe `.dark`) est agrandi et décalé pour que son dessin tombe exactement sur celui du clair. Résultat : dessin de 480 px sur ordinateur (373 avant, + 29 %), 240 px sur téléphone (≈ 200 avant), sans faire descendre le contenu.
- **Passage manuel** (chargée de formation, 320 à 1440 px, clair et sombre, « Grand texte » au maximum) : aucun chevauchement avec la bulle de l'en-tête ni le bouton « Menu », aucun défilement horizontal, ≥ 40 px entre le logo et le titre de la page. Corrigé au passage : entre 768 et 1023 px, avec « Grand texte », le logo recadré touchait l'icône de déconnexion (il commençait à la hauteur des icônes) ; il passe donc sous la rangée d'icônes jusqu'à 1023 px, et plus seulement sous 768 px.
- **Pourquoi** : agrandir le logo (NOTES-01) et libérer de la place sur la page de connexion (NOTES-14) sans attendre le fichier original.
- **Alternatives écartées** : halo du logo sombre dessiné en CSS (`drop-shadow`) sur le logo clair recadré, pour n'avoir qu'une image : essayé, le texte sombre reste illisible, car l'original a un fond blanc plein entre les lettres, pas seulement une lueur ; recadrage en CSS seul (`object-view-box`) : non pris en charge par Firefox ni Safari ; réencodage par le navigateur (canvas) : alpha sans perte, logo sombre à 89 Ko ; vectoriser ou redessiner le logo nous-mêmes (lettrage au pinceau déformé ; c'est la marque de l'ADAC).
- **Suite** : fichier original demandé à l'ADAC (`questions-pour-adac.md` §H). Avec un SVG, le plafond de 480 px et le halo disparaissent : une version claire du texte suffira en mode sombre.

## D72 — Pages publiques : carte, formes décoratives et panneau d'accueil (NOTES-14, #85)
- **Date** : 2026-11-29. Branche `feature/login-welcome`. Choix de Manon sur maquettes : « deux cartes et le décor » (mélange des options B et C ; maquettes rendues sur la vraie page, écartées : carte d'accueil seule, deux colonnes sans décor, décor seul).
- **Constat** : sur grand écran, le formulaire de connexion était une colonne de 295 px dans le vide, et rien ne disait ce qu'est le site. Un logo plus grand ne réglait pas cela et poussait « Se connecter » hors de l'écran à 1024 × 768 ; une image de fond nuisait au contraste.
- **Décision** : (1) nouveau gabarit `templates/AuthShell` pour les quatre pages publiques (connexion, activation, mot de passe oublié, réinitialisation) : le contenu dans une carte (`--card`, bordure, rayon 30 px), et derrière, quatre carrés arrondis aux couleurs du logo, décoratifs (`aria-hidden`, fixes, sans clic, `z-index: -1` dans un empilement isolé) ; plus discrets en mode sombre, absents en contraste élevé ; (2) sur la connexion seulement, un panneau d'accueil (`features/auth/components/WelcomePanel`) : « Bienvenue sur le portail de formation de l'ADAC », une phrase et trois points (formations, documents, échanges), libellés provisoires en attendant le vocabulaire de l'ADAC (§F) ; teinte pêche sur fond clair, carte sombre à liseré orange en mode sombre, simple cadre en contraste élevé ; (3) deux colonnes dans une requête de conteneur en rem (56 rem) : panneau à gauche, formulaire à droite ; en dessous, et avec « Grand texte », une seule colonne, le formulaire d'abord ; (4) dans le document, la carte précède le panneau : « Connexion » (`h1`) reste le premier titre, avant le `h2` du panneau, qui ne contient rien de focalisable ; seul l'ordre visuel le place à gauche ; (5) les colonnes de 295 px (`LoginPage`, `LoginForm`, `AuthForm`) prennent la largeur de la carte.
- **Passage manuel** (320 à 1440 px, clair, sombre, contraste élevé, « Grand texte » au maximum) : « Se connecter » visible sans défiler jusqu'à 1024 × 768 et 1280 × 720, aucun défilement horizontal. Corrigé au passage : sur téléphone, le carré jaune de droite, derrière le logo, semblait en faire partie ; il passe à côté de la carte. L'activation, formulaire long, défile un peu à 900 px de haut.
- **Alternatives écartées** : panneau avant la carte dans le document (le `h2` précéderait le `h1`) ; panneau sur les quatre pages (il parle de la connexion) ; deux colonnes par `@media` en px (ne suivrait pas « Grand texte »).
