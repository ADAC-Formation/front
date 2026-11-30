# Points pour Charlotte — décisions du front, impacts sur le back, questions

> Document à partager avec `design-front.md`. Rédigé par Manon le 2026-10-31 après lecture complète du repo `back` (branche `dev`).
> Principe : le front s'aligne sur le back (D1), sauf le design, qui est une décision du front (D41).
> Quand `docs/tech.md` entre en conflit avec un autre document du back, **`tech.md` l'emporte** (D40).

## À envoyer à Charlotte
Ce qui reste à dire à Charlotte **depuis sa réponse du 2026-11-09** (`reponses-pour-manon.md`, résumée au §0 ci-dessous). À remettre à Charlotte quand Manon le décide ; une fois envoyé, vider cette section et y noter la date d'envoi. Chaque nouvelle entrée ajoutée plus bas dans ce document est aussi recopiée ici.

Dernier envoi : 2026-11-02 (matin). Charlotte a répondu le 2026-11-09.

### À1. Ce que nous avons fait de tes réponses

Tout est pris en compte côté front ; rien de ce qui suit n'est une question.

- **Q13** (`inscriptionId` du stagiaire) : mergé (PR #13), branché dans le front et essayé sur le vrai back le 2026-11-09. Merci.
- **Q2, Q5, Q7, limite du message, destinataire inconnu** : le front est aligné (liens d'activation et de réinitialisation, fichiers pdf / jpg / jpeg / png / docx de 10 Mo, `OffsetDateTime`, 1–5000 caractères, `403` dans les deux cas).
- **Q11a** : le contournement du front pour `formateurId` (envoyer l'identifiant de la chargée connectée) est gardé, avec son commentaire mis à jour.
- **Accords de Manon** : Q8.3 (`activated`), Q14 (`GET /messages/recipients`) et Q15 (chemin `PATCH /api/messages/conversations/{conversationId}/read`) sont validés ; le front passera à chacun dès qu'il est mergé.
- **Q3, Q8.2, Q9, Q10, Q12** : Manon a demandé l'avis de l'ADAC (document de questions prêt), rien à faire de ton côté d'ici là, **sauf à ne rien développer** pour Q3 et Q8.2 (formateur). Q10 est tranché : PCB = Point Conseil Budget.

### À2. Ce que tu as mergé le 2026-11-19 (PR #14 à #20), et ce que le front en fait

Merci : tout ce qui était « attendu » est dans `dev`. Côté front (branche `feature/adopt-back-endpoints`, décision H19) :

| Réf. | Mergé | Côté front |
|---|---|---|
| Q1 | `PATCH /users/me/password` (#18) | Formulaire du profil prêt ; `400`, `403` (ancien mot de passe faux) et `429` (verrou) affichent ton message. À éprouver à la main sur le vrai back. |
| Q8.3 | champ `activated` (#17) | Fait : « Actif », « Suspendu » ou « Jamais activé », et « Renvoyer le code » à la place de « Réactiver » (qui répondrait `409`) pour un compte jamais activé. |
| Q14 | `GET /messages/recipients` (#19) | Fait, **usage volontairement restreint** : ta liste est plus large que la règle du front (formateur : tout formateur et stagiaire actif ; stagiaire : tout formateur actif). Le front garde sa règle (formateur : ses stagiaires ; stagiaire : les formateurs de ses formations) et n'utilise l'endpoint que pour trouver la chargée de formation. |
| Q15 | `PATCH /messages/conversations/{id}/read` (#19) | Fait : un appel par fil (et un de plus si un message arrive pendant que le fil est ouvert). |
| Q16 | `GET /users/{id}/inscriptions` (#20) | Fait pour la chargée de formation (un appel). Le formateur reçoit `403` : le front garde pour lui le parcours des formations. **Réglé le 2026-11-20 par Manon** : ouvert au formateur pour ses propres formations (branche `feature/user-inscriptions-for-formateur`, à relire) ; le front bascule après le merge. |
| Q11b | `404` pour une route inconnue (#15) | Vérifié sur le back local : `PATCH …/formateur` répond `404`. Rien à faire. |
| `.xlsx` | accepté (#16) | Fait : accepté et libellé « Excel » ; `.xls` et `.xlsm` restent refusés. |
| Formation archivée | `409` au dépôt et à la suppression (#16) | Le front les rendait déjà en lecture seule ; ton `409` ne sert que si la formation est archivée pendant que la page est ouverte (le message du back s'affiche). |
| `uploadedBy`, `fileUrl`, barre finale | `id` / `prenom` / `nom` seulement, `fileUrl` retiré (#14) | Le front ne lisait que ces trois champs et jamais `fileUrl` : rien à changer, fixtures de test alignées sur ta réponse. |

### À3. Toujours en attente

- **Q3, Q8.2 (formateur)** : ne rien développer avant la décision commune ; Manon attend l'avis de l'ADAC (`questions-pour-adac.md` §C).
- **Q9, Q10, Q12** : Q9 (`reference`) et Q10 (« Spécial PCB ») attendent l'ADAC ; Q12 (`details[]` de l'import Excel : `{ligne, colonne, message}`) attend le vrai fichier de l'ADAC (R10), les colonnes restent celles de `tech.md`.
- ~~**`role` sur le `formateur` de `FormationResponse`**~~ : vérifié le 2026-11-20 sur le back local (les trois formations d'un stagiaire renvoient `formateur.role = ADMIN`). Rien à faire.
- **URL signée ou proxy ?** Le ticket 027 parle d'« URL signée » ; `tech.md` §6 décrit un proxy binaire (`GET /documents/{id}/download`). Le front suit `tech.md` (G1). Rien à changer si le proxy est le choix voulu.
- ~~**Erreur de configuration du stockage**~~ : documenté par Manon dans `.env.example` du back (même branche que la Q16 formateur).

### À7. Message groupé : constats sur le back local (vérifiés le 2026-11-19) — nouveau

Vérifié sur le back local (`dev`, comptes de dev) en terminant le ticket 032. Le reste suit `tech.md` §7 : formation d'un autre formateur → `404`, filtre `MANUAL` ou `MISSING_DOCS` pour un formateur → `403`, groupe pour un stagiaire → `403`, et `recipients` limité au lecteur dans les fils et la liste des conversations (aucune fuite d'e-mails entre stagiaires). Quatre points restent :

**a. Bug : les notifications de message ne sont jamais enregistrées (individuel et groupé).** Après plusieurs envois, la table `notifications` ne contient aucune ligne `NEW_MESSAGE` (seulement des `DOCUMENT_UPLOADED`). Cause probable : `MessageServiceImpl.notifyAfterCommit` appelle `NotificationServiceImpl.notify` depuis `afterCommit`, et `notify` est `@Transactional` (REQUIRED) : il rejoint la transaction déjà validée et son `save` n'est jamais commité. US-013 AC-07 et US-014 AC-04 (une notification par destinataire) ne sont donc pas tenues. **Corrigé par Manon et mergé dans `dev` (PR #22, `42dbdcb`).** Variante locale : seul `notifyAfterCommit` de `MessageServiceImpl` change (le notifier tourne dans sa propre transaction, `TransactionTemplate` en `REQUIRES_NEW`). Le `notify` partagé garde son comportement, donc rien ne change pour les autres appelants ; un `REQUIRES_NEW` sur `notify` lui-même changerait leur atomicité, je ne l'ai pas fait. Test d'intégration `MessageNotificationIntegrationTest` (3 tests, rouge avant le correctif, vert après) puis vérifié de bout en bout sur le back local : un envoi groupé et un envoi individuel créent chacun une notification `NEW_MESSAGE` (`entityType` `MESSAGE`, `entityId` = l'expéditeur). Toute la suite du back passe, sauf 2 tests de `CategoryRepositoryTest` qui échouent déjà sur `dev` avec ma base locale (5 catégories au lieu de 6 : données locales, sans lien).

**b. `tech.md` §7, aperçu d'un groupe vide.** *(Réglé le 2026-11-20 : `tech.md` corrigé par Manon, branche `fix/group-message-recipient-rules`, à relire.)* Il dit « mêmes règles que l'envoi » (donc `400`), mais le back répond `200 []` ; seul l'envoi répond `400 « Aucun destinataire trouvé pour ce filtre »`. À corriger dans `tech.md` : le front suit le comportement réel.

**c. Comptes jamais activés dans les groupes.** *(Réglé le 2026-11-20 par Manon, même branche : mêmes destinataires pour la chargée et le formateur, jamais activés inclus, comptes suspendus écartés ; voir `changements-back.md`.)* Pour la chargée de formation, l'aperçu et l'envoi `FORMATION` et `MISSING_DOCS` incluent des stagiaires `isActive: false` jamais activés ; le formateur, lui, ne les inclut pas (`canMessage(rôle de l'appelant, destinataire)` est appliqué après la résolution). **Le comportement de la chargée est le bon** : un message est rangé par destinataire, donc un stagiaire qui active son compte en retard retrouve le message dans son fil, et la notification l'attend dans la cloche. Deux questions : (1) aligner le formateur sur la chargée (aujourd'hui, le message d'un formateur ne parvient jamais à ses stagiaires pas encore activés) ; (2) les comptes **suspendus** (`activated: true`, `isActive: false`) doivent-ils recevoir ? Le message serait lu à la réactivation. À décider ensemble (qui reçoit quoi).

**d. `userIds[]=…`.** Un aperçu écrit `userIds[]=3&userIds[]=13` répond `400` avec une page HTML de Tomcat (pas le JSON `{status, message, details}`). Le front envoie `userIds=3&userIds=13` (accepté), rien à faire ; à savoir si un autre client appelle cette route.

---

## 0. Réponses de Charlotte (reçues le 2026-11-09, `reponses-pour-manon.md`)

> Règle confirmée : `docs/tech.md` fait foi, Charlotte le met à jour quand elle change le contrat.

| Question | Réponse | Suite côté front |
|---|---|---|
| Q1 mot de passe | `PATCH /api/users/me/password` `{ oldPassword, newPassword }` dans la V1 ; détail des erreurs à venir | Formulaire du profil (ticket 044) quand c'est mergé |
| Q2 e-mails | Lien `/activation?email=…` et `/reinitialisation?email=…` (jamais le code) | Rien à changer (déjà géré et testé) |
| Q3, Q8.2 formateur | À décider ensemble ; **ne pas développer avant** ; Manon demande l'avis de l'ADAC (`questions-pour-adac.md` §C) | Bloqué |
| Q4, Q6, Q8.1 | Décisions du front / rien à faire côté back | — |
| Q5 fichiers | pdf, jpg, jpeg, png, docx, 10 Mo | Message de refus cite JPEG (fait) |
| Q7 dates | `OffsetDateTime` partout (`…Z`) ; `tech.md` est faux et sera corrigé | Commentaires corrigés (fait) |
| Q8.3 `activated` | Champ booléen ajouté à `UserResponse` ; **Manon : OK** | « Jamais activé » / « Suspendu » + renvoi du code, après merge |
| Q9 `reference` | Champ optionnel si l'ADAC s'en sert ; Manon demande à l'ADAC (§D) | En attente |
| Q10 PCB | **Point Conseil Budget** (réponse de Manon, 2026-11-09) ; reste à savoir si « Spécial PCB » est un public, une catégorie ou un type d'intervenant (§D) | — |
| Q11a `PUT` | `formateurId` absent ou `null` = inchangé ; à la création `null` = chargée connectée ; le contournement du front est correct | Commentaire mis à jour |
| Q11b `PATCH /formateur` | 500 à corriger (404/405) | — |
| Q12 import | `details[]` `{ligne, colonne, message}` d'accord sur le principe ; attend le vrai fichier de l'ADAC (§E) | En attente |
| Q13 | Mergé (PR #13) | Fait côté front ; test manuel sur le vrai back validé le 2026-11-09 |
| Q14 `GET /messages/recipients` | Proposé ; **Manon : OK** | `useRecipients` appelle l'endpoint après merge |
| Q15 | `PATCH /api/messages/conversations/{conversationId}/read` ; **Manon : OK pour ce chemin** | `markThreadRead` en un appel après merge |
| Limite du message | 1–5000 caractères, ajoutée à `tech.md` §7 | Déjà appliquée |
| Destinataire inconnu | `403` dans les deux cas (pas de `404`, pour ne pas révéler quels comptes existent) ; `tech.md` corrigé | Rien à changer |
| Q16 | **Pas de réponse** | À relancer avec les points du §7 |

## 1. Décisions prises côté front (pour information)

| # | Décision | Détail |
|---|---|---|
| 1 | **Design propre au front** | Thème conservé (Syne + Plus Jakarta Sans, tokens `oklch`, mode sombre / grand texte / contraste élevé). Décrit dans `design-front.md`, même structure que `DESIGN.md`. Merci de ne pas considérer `DESIGN.md` comme la référence visuelle du front. |
| 2 | **Polices auto-hébergées** | Google Fonts transmet l'adresse IP des visiteurs à un tiers : on s'en passe (RGPD). TICKET-043 (« Manrope via Google Fonts ») n'est donc pas suivi sur ce point. |
| 3 | **Responsive** | Desktop d'abord, mais responsive avec une bonne UX tablette et mobile (le PRD demande « responsive »). |
| 4 | **Git** | Même flux que le back : une branche par thème (`feature/setup`, `feature/auth`, `feature/users`…), une seule PR vers `dev` au dernier ticket de la branche, Conventional Commits en anglais. Aucun push sans décision de Manon. |
| 5 | **Structure du code** | `src/features/<domaine>/` + composants partagés en Atomic Design (`ARCHI.md` : « structure gérée par elle »). Les chemins des tickets (`pages/`, `services/`, `context/`) ne sont donc pas suivis à la lettre. |
| 6 | **Dockerfile + CI dans le repo front** | Suivant `INFRASTRUCTURE.md` §4 : `Dockerfile` (node:20-alpine → nginx:alpine), `.dockerignore`, `.github/workflows/ci.yml`, `.env.example`. Charlotte garde compose, nginx, TLS, CD. |
| 7 | **Documentation en français** | Conformément à `AGENTS.md` ; commits en anglais. |
| 8 | **Tickets et SDD propres au front** | Le front écrit sa propre spec et ses propres tickets (SDD), puis les compare aux tickets 008–049 de Charlotte pour signaler les écarts. |
| 9 | **Pré-contrôle des fichiers côté client** | pdf, jpg, png, docx, 10 Mo max (valeurs de TICKET-027) ; le back reste l'autorité. |

## 2. Impacts sur les documents de Charlotte

### 2.1 `STACK.md` — versions et ajouts réellement utilisés par le front

| Ligne | Aujourd'hui | Réel / prévu |
|---|---|---|
| Framework | React + Vite 5 | React 19 + Vite 8 |
| Routing | React Router v6 | react-router 8 (`createBrowserRouter`) |
| UI | non définie | CSS Modules + tokens CSS, lucide-react (Atomic Design) |
| Formulaires | React Hook Form (probable) | React Hook Form confirmé |
| Données | — | **TanStack Query** + axios (cache, sondage des notifications) |
| Tests | Vitest + Testing Library + MSW | idem + **jest-axe** (accessibilité) |

→ Mettre à jour `STACK.md` si tu le souhaites (pas urgent).

### 2.2 `INFRASTRUCTURE.md`

- **Contradiction interne** : §4 (L57–58) dit que le compose « pull l'image construite par le CI **de ce repo** », alors que §4 (L66), §28 et §30 disent que **le CI du repo front** build et pousse `ghcr.io/adac-formation/front`. Le front applique la 2ᵉ lecture. **À confirmer** (TICKET-010).
- **Tags** (§16) : le CI front pousse `X.Y.Z`, `X.Y` et `latest` sur un tag git `vX.Y.Z`, et `main` / `dev` + SHA sur push de branche. Valeur par défaut du compose : `FRONT_IMAGE_TAG` (aujourd'hui `latest`) → en prod, utiliser un tag versionné.
- **Healthcheck front** (§7 : `curl -f http://localhost/`) : `curl` est installé dans l'image front (absent de `nginx:alpine`).
- **Droits ghcr** : le push d'image demande que les Actions du repo front aient le droit `packages: write` (réglage d'organisation).
- **Cache après déploiement** (change `route-code-splitting`, D59) : le front est désormais découpé en une trentaine de fichiers `assets/*-<hash>.js`. Recommandation (information, rien à faire côté front) : servir `index.html` **sans cache long** (`Cache-Control: no-cache`) et `assets/*` (noms hachés) avec un cache long (`max-age=31536000, immutable`). Sinon, un onglet resté ouvert pendant un déploiement demande des fichiers qui n'existent plus : le front affiche alors « Cette page n'a pas pu être chargée » avec « Réessayer » (recharge l'application), mais il vaut mieux éviter le cas.
- **CI** : la CI du back ne se déclenche que sur PR vers `main` ; §14 prévoit `dev` et `main`. Le CI front se déclenche sur PR et push vers `dev` et `main`.

### 2.3 `DESIGN.md`
Voir `design-front.md`, dernière section (tableau d'écarts). Rien à modifier côté back ; à titre indicatif, `DESIGN.md` pourrait renvoyer vers `design-front.md` pour le front.

## 3. Questions pour Charlotte

### Q1 — Changement de mot de passe (bloquant pour TICKET-044)
TICKET-044 demande `changePassword(oldPassword, newPassword)` et « Ancien mot de passe incorrect », mais :
- `tech.md` : `PATCH /api/users/me` n'accepte que `emailNotificationsEnabled` ;
- je n'ai trouvé aucune route de changement de mot de passe dans le code.

Faut-il ajouter un endpoint (par ex. `PATCH /api/users/me/password` avec `{oldPassword, newPassword}`) ? Sinon la page Profil ne pourra pas proposer ce formulaire (le flux « mot de passe oublié » reste disponible).

**Mise à jour 2026-11-09** : le front a construit le formulaire (page profil, change `user-profile`) sur `PATCH /api/users/me/password` `{ oldPassword, newPassword }`, la route que tu avais annoncée. Elle n'est pas encore dans le back `dev` : peux-tu confirmer son arrivée et ses erreurs (`400` règle du mot de passe, `401` ou `403` quand l'ancien est faux) ? Le front affiche le `message` du back tel quel et ne déconnecte pas sur un `401` de cette route.

### Q2 — Activation et réinitialisation : d'où vient l'e-mail ?
`POST /auth/activate` et `/auth/reset-password` exigent `{email, code, newPassword}`, mais TICKET-017/018 ne prévoient que `activate(code, password)`. Le lien reçu par e-mail (`/activation`, `/reinitialisation`) contient-il l'adresse en paramètre (par ex. `?email=…`) ? Je n'ai pas trouvé le gabarit de l'e-mail dans le code. À défaut, le front demandera à l'utilisateur de saisir son adresse.

**Solution retenue par le front (2026-10-31)** : les pages `/activation` et `/reinitialisation` affichent toujours un champ « Adresse e-mail », prérempli et modifiable si le lien contient `?email=…`. Sans effet sur le contrat : la question reste ouverte pour que le lien contienne l'adresse (meilleure UX).

### Q3 — Portée des formations pour le rôle ADMIN (formateur) — demande de changement
Décision du front : **le formateur voit toutes les formations en lecture seule, avec « Mes formations » en filtre par défaut** (PRD, USERFLOW, TICKET-024).
`tech.md` dit l'inverse (« ADMIN : uniquement les siennes », 404 sinon). Pour appliquer la décision il faudrait :
1. `GET /api/formations` et `GET /api/formations/{id}` : ADMIN voit toutes les formations ;
2. un filtre « mes formations » (par ex. `?mine=true`, retiré du contrat par TICKET-022) ;
3. confirmer ce que le formateur peut lire sur une formation qui n'est pas la sienne (inscrits ? documents ?).

Le front applique sa décision (D46), qui l'emporte sur `tech.md` sur ce point : il faut donc aligner le back, sinon un formateur recevra 404 sur les formations des autres.

### Q4 — Tableau de bord — proposition de changement
Proposition : niveau 1 identique pour tous les rôles **Gestion · Messages · Notifications · Profil** (le stagiaire voit **Mes formations** à la place de Gestion) ; dans **Gestion** : **Formations · Formateurs · Stagiaires** (+ Catégories pour la chargée de formation).
Cela revient à `USERFLOW.md` et corrige TICKET-043, dont les tuiles pour SUPER_ADMIN (Formations, Formateurs, Stagiaires, Messagerie) font disparaître Notifications et Profil.

### Q5 — Types de fichiers et taille maximale
`tech.md` indique seulement « type non autorisé ou taille dépassée ». Le front pré-contrôle avec pdf, jpg, png, docx et 10 Mo (TICKET-027). La liste exacte (jpeg ? autres ?) et la taille du back sont-elles les mêmes ?

### Q6 — Inscriptions et documents ciblés : écrans
Le contrat existe (inscrire / désinscrire, document ciblé par stagiaire), mais aucun ticket front ne couvre « Inscrire un stagiaire » (US-006), « Modifier un utilisateur » (`PUT /users/{id}`, TICKET-050) ni le dépôt de document ciblé (US-010). Le front les ajoutera à son propre plan (SDD) ; pas de demande côté back.

### Q7 — Dates
`tech.md` décrit des `LocalDateTime` sans décalage (`2026-03-10T14:30:00`) alors que `ADAC_KNOWLEDGE.md` mentionne `OffsetDateTime` dans le code. Les DTO renvoient-ils un décalage horaire (`Z` / `+01:00`) ? Cela change l'affichage des dates dans le front.

### Q8 — Comptes : deux points à confirmer (change `users-account-management`)
1. `POST /api/users/stagiaires` : le front crée pour l'instant le stagiaire avec `formationIds: []` (le choix des formations arrive avec `feature/formations`). Le DTO du back accepte un champ vide ou absent ; **confirmé le 2026-10-31 contre le vrai back local : `201`**.
   Constats du même passage : `409` sur e-mail déjà utilisé (création et `PUT`), `403` pour ADMIN sur `POST`, `404` pour ADMIN sur `GET /users/{id}` d'un compte inactif, `PUT` partiel OK.
3. **Statut d'un compte** : un compte tout juste créé a `isActive: false` (jamais activé), identique à un compte suspendu dans `UserResponse`, et `PATCH /users/{id}/reactivate` répond `409` « Ce compte n'a jamais été activé — utilisez le renvoi du code d'activation ». Le front affiche donc « Inactif » pour tout `isActive: false` (D55). **Demande** : ajouter un champ (par ex. `activated` ou `activatedAt`) à `UserResponse` pour distinguer « jamais activé » (action : renvoyer le code) de « suspendu » (action : réactiver).
2. `GET /api/users/stagiaires` pour un ADMIN : `tech.md` indique « actifs uniquement, filtre par défaut : ses formations ». Or D46 donne au formateur toutes les formations en lecture. Le front affiche ce que le back renvoie ; si le formateur doit voir tous les stagiaires actifs, il faut aligner le back (même question que Q3). Le détail `GET /users/{id}` d'un stagiaire hors de ses formations peut aussi répondre 404 : le front affiche alors « Compte introuvable ».

### Q9 — Code de référence des formations (issu du site de l'ADAC)
Le catalogue du site officiel numérote chaque formation par un code de référence (ES01, MI02, DB04, PCB1, IN03…, voir `adac-site-reference.md`). `tech.md` ne prévoit aucun champ de ce type dans le DTO formation. Faut-il ajouter un champ optionnel (par ex. `reference`) ? Sinon le front n'affiche que le titre.

### Q10 — Sens de « PCB » — ✅ répondu par Manon le 2026-11-09 : Point Conseil Budget
Le site de l'ADAC parle d'« intervenants PCB » et d'une série « Spécial PCB » (PCB1 à PCB3) sans jamais définir le sigle. Que signifie-t-il, et faut-il en tenir compte dans le modèle (public cible, catégorie) ?

### Q11 — Changer le formateur d'une formation : `PUT` ignore `null`, `PATCH /formateur` répond 500 (change `formation-form`)
Constaté le 2026-11-01 contre le vrai back local (`dev`) :
- `PUT /api/formations/{id}` avec `{"formateurId": null}` répond `200` mais **ne change rien** : `null` est traité comme « champ absent ». Seul un identifiant de formateur actif (ou de la chargée de formation) est pris en compte.
- `PATCH /api/formations/{id}/formateur` (documenté « pas encore implémenté » dans `tech.md`) répond **`500`** au lieu d'un `404`/`501`.
- À la **création**, `formateurId: null` fonctionne : la chargée de formation est assignée.

Le front contourne : en modification, l'option « Assigné à la chargée de formation » envoie l'identifiant de la chargée connectée. Si le back préfère traiter `null` comme « auto-assigner » (comme à la création), ou implémenter le `PATCH`, le front pourra retirer ce détour. À confirmer.

### Q12 — Import Excel : erreurs dans un seul `message` (change d'import des formations)
Lu dans `ExcelImportUtil` (branche `dev`, lecture seule) : un fichier invalide répond `400` avec **une seule chaîne** `message` où les erreurs sont jointes par ` | `, chacune de la forme `ligne N, colonne X : texte` (50 erreurs au plus, puis « ... et d'autres erreurs »), et `details[]` n'est pas rempli. Limites : 2 Mo, 1000 lignes, `.xlsx` seulement.

Le front découpe ce texte pour afficher un tableau Ligne / Colonne / Problème (F20) et affiche telle quelle toute entrée non reconnue. C'est fragile : si le format du message change, le tableau se réduit à une liste de texte. Demande : remplir `details[]` avec une entrée par erreur (idéalement `{ligne, colonne, message}`). Les colonnes restent le placeholder de `tech.md` tant que le fichier réel d'ADAC n'est pas arrivé (R10).

### Q13 — Le stagiaire ne peut pas connaître son `inscriptionId` (ticket 028, documents du stagiaire) — ✅ résolu le 2026-11-09
Traité par le back (`dev`, commit `e1f7c35`) : `inscriptionId` dans `FormationResponse` pour le stagiaire inscrit (`null` sinon) et suppression de ses propres dépôts autorisée au stagiaire. Le texte d'origine est gardé ci-dessous pour mémoire.

`POST /documents` et `GET /documents?inscriptionId=` (stagiaire : « ses inscriptions ») exigent l'id de l'inscription. Mais `GET /formations/{id}/inscriptions` répond `403` à un stagiaire, `FormationResponse` n'a pas de champ d'inscription et `DocumentResponse.inscriptionId` n'existe qu'une fois un document déposé : un stagiaire ne peut donc pas déposer son premier document.

Proposition minimale : ajouter `inscriptionId` à `FormationResponse` **seulement pour le stagiaire inscrit** (aucune fuite d'e-mail), ou un `GET /api/inscriptions/me` (liste de ses inscriptions avec leur formation). Le front est écrit sur cette proposition en attendant ta réponse. Constat lié : `DELETE /documents/{id}` répond `403` à un stagiaire (`tech.md` §6), il ne pourra donc pas retirer un fichier déposé par erreur ; le front n'affiche pas « Supprimer » pour lui.

### Q14 — Messagerie : l'interface ne peut pas trouver la chargée de formation (ticket 031)
Règle du front : la chargée de formation écrit à tout le monde ; le formateur écrit à la chargée de formation et aux stagiaires de ses formations ; le stagiaire à la chargée de formation et aux formateurs de ses formations (`decisions-messagerie.md` H1). Aucun endpoint n'expose l'`id` d'un `SUPER_ADMIN` à un formateur ou à un stagiaire (`GET /users/{id}` est interdit pour un tiers, `GET /users/formateurs` ne renvoie pas les `SUPER_ADMIN`) : ils ne pourraient donc jamais lui écrire en premier.

Proposition : `GET /api/messages/recipients` → `UserResponse[]` des destinataires autorisés pour l'appelant (chargée de formation incluse, comptes actifs seulement). Le back reste maître des règles (403/404 de `POST /messages/send`). En attendant, le front dérive formateurs et stagiaires des endpoints existants et n'offre la chargée de formation que si elle est déjà connue (formateur d'une formation, conversation existante).

### Q15 — Messagerie : marquer tout un fil comme lu en un appel (ticket 031)
`PATCH /messages/{id}/read` ne marque qu'un message. Ouvrir un fil de N messages non lus coûte N appels. Proposition : `PATCH /api/messages/{conversationId}/read` (marque tous les messages entrants non lus de ce fil, `200` sinon rien à faire). Le front fonctionne déjà avec un appel par message (`decisions-messagerie.md` H5) et passera à l'appel unique dès qu'il existe.

### Limite du message** : le code du back impose `content` non vide et 5000 caractères au plus (`SendMessageRequest`), mais `tech.md` §7 ne le dit pas. Peux-tu l'ajouter au contrat ?

### Messagerie : deux écarts avec `tech.md` relevés sur le back local (2026-11-03)
- Un destinataire **inconnu** à `POST /messages/send` répond `403` « Vous ne pouvez pas écrire à ce destinataire », alors que `tech.md` §7 annonce `404`. Le front traite les deux de la même façon ; peux-tu aligner le contrat ou le code ?
- `createdAt` / `readAt` des messages sont renvoyés en UTC avec `Z` et microsecondes (`2026-11-03T09:45:10.02948Z`), alors que `tech.md` les décrit comme `LocalDateTime`. Sans conséquence pour le front (il convertit à l'heure locale) ; à confirmer que c'est voulu.

### Q16 — Inscriptions d'un stagiaire (profil vu par la chargée de formation / le formateur)
Pour afficher, sur le profil d'un stagiaire, ce qu'il a envoyé dans chacune de ses formations, le front doit connaître ses inscriptions. Aucun endpoint ne les donne (`GET /users/{id}` ne les contient pas) : le front lit la liste d'inscrits de chaque formation que l'appelant peut consulter et retient celles du stagiaire (une requête par formation, `404` ignoré pour le formateur hors de ses formations).

Proposition : `GET /api/users/{id}/inscriptions` → `{ id, formation }[]` (SUPER_ADMIN : toutes ; ADMIN : celles de ses formations ; la même règle que `GET /api/documents?inscriptionId=`). Le front passera à cet appel unique dès qu'il existe.

### Q17 — Toujours envoyer les e-mails de notification au stagiaire (NOTES-04, Qualiopi ind. 30) — nouveau, 2026-11-20 · **traitée le 2026-11-28 par Manon** (voir la fin de cette section)
Décision de Manon : le stagiaire doit toujours recevoir les e-mails, notamment le futur questionnaire à froid (six mois après la formation). Le front a retiré l'interrupteur « Notifications par e-mail » du profil du stagiaire ; le formateur et la chargée de formation le gardent.

Côté back, rien n'empêche encore un stagiaire d'être sans e-mails : `EmailServiceImpl.sendNotificationEmail` saute tout compte à `emailNotificationsEnabled = false`, et `PATCH /users/me` accepte ce champ pour tous les rôles. Sans l'interrupteur, un stagiaire qui l'aurait coupé avant ne pourrait plus le rallumer (en local au 2026-11-20 : aucun, les 13 stagiaires sont à `true`).

Proposition : (1) envoyer la notification au stagiaire quel que soit le champ (ou refuser `emailNotificationsEnabled` de `PATCH /users/me` pour le rôle STAGIAIRE) ; (2) remettre à `true` les stagiaires déjà à `false` (migration), si des comptes existent en production. À décider avec Manon (D66 : change ce que l'utilisateur reçoit, et la migration touche le schéma de données) : rien n'est codé côté back.

**Mise à jour du 2026-11-28** : Manon a élargi la règle à **tous les rôles** (réunion du 27/11) et a fait le changement elle-même dans le back (D66) : branche `fix/notification-emails-always`, journal `changements-back.md` du 2026-11-28. La notification part quel que soit `emailNotificationsEnabled` ; le champ reste dans `PATCH /users/me` et `UserResponse` (aucun contrat cassé) ; **pas de migration** (inutile : le champ n'est plus lu à l'envoi). Constat : `sendNotificationEmail` n'a aucun appelant sur `dev`, donc aucune notification ne part encore par e-mail ; la règle s'appliquera quand l'envoi sera branché (NOTES-28 à 30). Il te reste seulement à relire, et à dire plus tard si on retire le champ ou si on le garde inutilisé.

### Q26 — Supports à envoyer d'un formateur : catégorie des fichiers de compte (migration V10) et copie dans une formation (NOTES-08) — nouveau, 2026-11-30, fait par Manon
Décisions de Manon (`decisions-documents-formateur.md` K1 à K10) : le formateur a une page « Mes documents » (tuile dans « Gestion ») avec ses qualifications, ses « Supports à envoyer » et ce qu'il a déposé dans ses formations ; « Envoyer » copie un support dans une ou plusieurs de ses formations. Manon l'a fait elle-même dans le back (D66) : branche `feature/formateur-supports`, `3df9f51` à `5fee2a9`, PR #38 vers `dev`, **à relire et merger** (journal `changements-back.md` du 2026-11-30). **Changement de schéma** : migration `V10`, colonne `documents.category` (`QUALIFICATION` / `LIBRARY`), lignes de compte existantes à `QUALIFICATION`. **Contrat additif** : `category` sur `POST` / `GET /api/documents` (avec `userId`, `QUALIFICATION` par défaut), `category` dans `DocumentResponse`, nouvel endpoint `POST /api/documents/{id}/copies` `{ formationId }` (copie indépendante, notification aux inscrits). À relire surtout : la migration et les droits de la copie (compte source, puis formation).

### Q25 — CV des formateurs : documents rattachés à un compte, migration V9, notification sans e-mail (NOTES-07) — nouveau, 2026-11-30, fait par Manon
Décisions de Manon (`decisions-cv-formateurs.md` V1 à V13) : section « Parcours et qualifications » sur le profil du formateur (indicateur Qualiopi 21), visible du formateur concerné et de la chargée de formation seulement. Manon l'a fait elle-même dans le back (D66) : branche `feature/formateur-qualifications`, `c9c5b00` à `8ac90b9`, PR #37, **mergée le 2026-11-30** (journal `changements-back.md` du 2026-11-30). **Changement de schéma** : migration `V9`, colonne `owner_user_id` sur `documents` et contrainte « exactement un rattachement » (formation, inscription ou compte). **Contrat additif** : `userId` sur `POST /api/documents`, `GET /api/documents?userId=`, `userId` dans `DocumentResponse`. **Nouveau type de notification** pour la chargée de formation, **sans e-mail** (exception ponctuelle à M2) : il faudra un moyen d'exclure ce type de l'envoi. À relire surtout : la migration et les droits (formateur sur ses propres fichiers, chargée sur tous, compte suspendu sans nouveau dépôt).

### Q24 — E-mails des notifications, type `FORMATION_ENROLLED`, e-mail de bienvenue (NOTES-29, NOTES-30, NOTES-40) — nouveau, 2026-11-30, fait par Manon
Décisions de Manon (`decisions-emails.md` M1 à M9, M11) : chaque notification part aussi par e-mail (un seul tant qu'une notification du même type pour la même chose n'est pas lue ; jamais à un compte suspendu) ; l'inscription crée une notification `FORMATION_ENROLLED` ; tous les e-mails portent la signature de la charte ; l'e-mail d'activation devient un e-mail de bienvenue. Manon l'a fait elle-même dans le back (D66) : branche `feature/notification-emails`, PR #36, **mergée le 2026-11-30** (journal `changements-back.md` du 2026-11-30). **Change ce que les utilisateurs reçoivent** et le contrat de façon **additive** (une valeur de `type`) ; aucune migration. À relire surtout : l'envoi après le commit et asynchrone (`NotificationEmailDispatcher`, `AsyncConfig`) et la propriété `app.frontend-url` (défaut prod `https://portail.adac.asso.fr`, rien à ajouter au déploiement si c'est le bon domaine). Reste ouvert depuis Q17 : retirer `emailNotificationsEnabled` ou le garder inutilisé.

### Q23 — Archiver une conversation : table `conversation_archives` et deux endpoints (NOTES-20) — nouveau, 2026-11-30, fait par Manon
Décision de Manon (`decisions-messagerie.md` H25) : chaque utilisateur archive une conversation pour lui seul ; un nouveau message ne la désarchive pas. Manon l'a fait elle-même dans le back (D66) : branche `feature/conversation-archive`, `5deb222`, PR #35, **mergée le 2026-11-30** (journal `changements-back.md` du 2026-11-30). **Changement de schéma** (migration V8, table `conversation_archives`) et de contrat **additif** (`PATCH …/conversations/{id}/archive` et `/unarchive`, champ `archived` dans `GET /api/messages`) : à relire, surtout la migration. Le conflit avec la PR #34 est résolu dans #34 (2026-11-30).

### Q22 — Formations de l'interlocuteur dans `GET /api/messages` (NOTES-06) — nouveau, 2026-11-30, fait par Manon
Décision de Manon (`decisions-messagerie.md` H24) : la chargée de formation et le formateur filtrent leurs conversations par formation. Manon l'a fait elle-même dans le back (D66) : branche `feature/conversation-formations`, `2d0bb67`, PR #34, mise à jour avec `dev` le 2026-11-30, **mergée le 2026-11-30** (journal `changements-back.md` du 2026-11-30). Chaque conversation porte `formations`, limitées à ce que l'appelant peut voir. **Changement de contrat additif** : à relire, surtout la règle de visibilité (le formateur ne voit que ses formations, le stagiaire seulement celles qu'il partage).

### Q21 — Relance des pièces manquantes : l'envoyer aussi par e-mail (NOTES-40, #112) — nouveau, 2026-11-29
Décision de Manon (`decisions-documents.md` G37) : depuis la page d'une formation, la chargée de formation ou le formateur relance les stagiaires à qui il manque des pièces. Le front envoie **un message individuel par stagiaire** (`POST /messages/send`, `recipientIds: [id]`), avec la liste de ses pièces ; le back crée la notification. Rien n'est changé côté back.

Manon veut aussi que la relance parte **par e-mail**. Aujourd'hui aucune notification ne part par e-mail (`sendNotificationEmail` sans appelant, voir Q17). À décider ensemble, avec NOTES-28 à 30 (accord pour être recontacté, e-mails automatiques) : (1) brancher l'e-mail sur **toutes** les notifications de message (la relance en profite sans rien de plus), ou (2) seulement sur les relances, ce qui demande au front de les distinguer (un champ sur `POST /messages/send`, ou un endpoint dédié `POST /formations/{id}/relance-documents` qui ferait message + notification + e-mail côté back). Change ce que le stagiaire reçoit (D66, cas 2) : rien n'est codé.

**Décision du 2026-11-30** (Manon, `decisions-emails.md` M2 à M9) : option (1). Chaque notification part aussi par e-mail, à tous les rôles, sauf si le destinataire a déjà une notification non lue du même type pour la même chose (M4). La relance n'a donc ni champ ni endpoint dédié. Plan du back à valider par Manon avant de coder.

### Q20 — Formation obligatoire à la création d'un stagiaire (NOTES-25) — nouveau, 2026-11-28, fait par Manon
Décision de Manon (réunion du 27/11 ; `decisions-inscriptions.md` J11) : un stagiaire créé depuis le formulaire a toujours au moins une formation. Manon l'a fait elle-même dans le back (D66) : branche `fix/stagiaire-requires-formation` (journal `changements-back.md` du 2026-11-28). `POST /users/stagiaires` répond `400 « Au moins une formation est obligatoire »` si `formationIds` est absent ou vide. **C'est un changement de contrat** : à relire. L'import Excel n'est pas touché : il crée toujours des stagiaires sans inscription (à inscrire ensuite depuis leur page).

### Q19 — Filtre `MISSING_DOCS` du message groupé : retiré du front, encore accepté par le back — nouveau, 2026-11-27
Décision de Manon (G26, H21 ; NOTES-17) : le message groupé ne propose plus « Documents manquants ». Le front n'envoie plus `filterType=MISSING_DOCS` (aperçu) ni `filter.type: MISSING_DOCS` (envoi) ; il garde `FORMATION` et `MANUAL`.

Côté back, le type existe toujours (`tech.md` §7) et reste utilisable par un appel direct. Le retirer casse un contrat existant (D66, cas 4) : rien n'est codé. À décider avec Manon : retirer le type du back et de `tech.md`, ou le garder inutilisé.

### Q18 — Bouton « Envoyer un retour » : variable `FEEDBACK_RECIPIENT` en prod — nouveau, 2026-11-23
Décision de Manon (`docs/decisions/decisions-feedback.md`, U15) : la chargée de formation et les formateurs pourront envoyer un bug ou une suggestion depuis le header. Le back reçoit `POST /api/feedback` (branche `feature/feedback`, journal dans `changements-back.md`) et envoie un email via le mailer existant, sans rien stocker.

Ce qu'il te faut faire, seulement côté déploiement : ajouter `FEEDBACK_RECIPIENT=ManonGodfroy@protonmail.com` à l'env de prod (adresse de Manon pour l'instant ; à remplacer à la passation par celle de la personne qui reprend, U10), **et** l'ajouter à la liste `environment:` du service `backend` dans `docker-compose.yml`, qui passe chaque variable explicitement. Sans elle, chaque envoi répond `503` (le back démarre quand même). Détail du changement : `changements-back.md`, entrée du 2026-11-23.

## 4. Conflits entre `tech.md` et les autres documents du back

Règle appliquée : **`tech.md` l'emporte** (D40). La colonne « Décision » est à trancher par Manon, puis à communiquer à Charlotte.

| # | Sujet | `tech.md` | Autre document | Suivi par défaut | Décision |
|---|---|---|---|---|---|
| 1 | Compte non activé à la connexion | 403 « Compte non activé… » | TICKET-016 : 401 « Compte non activé » | `tech.md` (403) | ☐ |
| 2 | Mot de passe oublié — e-mail inconnu | toujours 200, même message | TICKET-018 : test 200 ou 404 ; USERFLOW : « email non reconnu → erreur » | `tech.md` (toujours le même message) | ☐ |
| 3 | Activation : 429 | `/activate` ne renvoie jamais 429 ; `/resend-activation` oui | US-002 AC-05 | `tech.md` | ☐ |
| 4 | Corps d'activation / reset | `{email, code, newPassword}` | TICKET-017/018 : sans e-mail | `tech.md` (voir Q2) | ☐ |
| 5 | Suspendre un compte | `PATCH /users/{id}/deactivate` · `/reactivate` | TICKET-021 : `PATCH /users/{id}` avec `isActive` | `tech.md` | ☐ |
| 6 | Lister les comptes | `GET /users/formateurs` · `/stagiaires` | TICKET-021 : `getUsers(role, isActive)` | `tech.md` | ☐ |
| 7 | Formations visibles par ADAC/ADMIN | uniquement les siennes | PRD, USERFLOW, TICKET-024 : toutes en lecture | **à décider avec Charlotte après l'avis de l'ADAC (Q3) ; ne pas développer avant** | ☐ |
| 8 | Télécharger un document | `GET /documents/{id}/download` (flux, cookie) | TICKET-027 : « URL signée » ; DTO expose aussi `fileUrl` | `tech.md` (blob) | ☐ |
| 9 | Marquer lu | `PATCH /messages/{id}/read` (un message) | TICKET-031 : `markAsRead(conversationId)` | `tech.md` (un appel par message, en parallèle) | ☐ |
| 10 | Filtre de message groupé | `MANUAL` ; `POST /messages/send` + `GET /messages/group/preview` | TICKET-032 : `FREE_SELECT`, `/messages/group` | `tech.md` | ☐ |
| 11 | Types de notification | `type` : `NEW_MESSAGE`, `DOCUMENT_UPLOADED`… ; `entityType` : `FORMATION` \| `MESSAGE` | TICKET-035 : MESSAGE / DOCUMENT / FORMATION | `tech.md` (icône selon `type`) | ☐ |
| 12 | Profil d'un utilisateur par un stagiaire | `GET /users/{id}` interdit au stagiaire ; pas de `GET /users/me` | USERFLOW : « Mon profil » | utiliser `GET /auth/me` | ☐ |
| 13 | Changement de mot de passe | aucun endpoint | TICKET-044 | `PATCH /users/me/password` annoncé par Charlotte (Q1) | ✅ |
| 14 | Tuiles du tableau de bord | — | DESIGN / USERFLOW (Gestion·Messages·Notifications·Profil) vs TICKET-043 (SA : Formations·Formateurs·Stagiaires·Messagerie) | **décidé : USERFLOW (Q4)** | ✅ (proposition) |

_Dernière mise à jour : 2026-11-09 (réponses de Charlotte)._

## 5. CI du front : `npm run check` (TICKET-010)

La CI du front (`.github/workflows/ci.yml`) exécute désormais `npm run check` (lint + tests Vitest + build avec `VITE_API_URL=/api` + contrôle du budget de taille du fichier d'entrée) à la place de lint + build seuls. Aucune action requise de ta part ; à confirmer avec toi si tu veux conserver ces étapes dans ton flux de déploiement (TICKET-010).

## 6. Écarts relevés pendant le branchement de l'authentification (change `auth-real-backend`)

- **Libellé du bouton de connexion** : US-001 AC-01 dit « Commencer la session » ; la coque du front dit « SE CONNECTER » et a été conservée (D11).
- **« Identifiant » vs e-mail** : le plan parlait d'un « identifiant donné par ADAC » ; `tech.md` n'accepte que l'e-mail à la connexion (D40).
- **Développement local** : le `docker-compose.yml` du back est orienté production (profil `prod`, aucun port publié, image front absente). Le front le complète par une surcharge versionnée dans `docs/dev/` (D53), sans rien modifier dans le repo `back`. Un court paragraphe « développer le front contre le back en local » dans ta documentation éviterait ce détour — à ta convenance.

## 7. Documents d'une formation (ticket 027) — ajouté le 2026-11-02, après l'envoi du matin

Contrat vérifié sur le back local (dépôt, liste, téléchargement, suppression, avec un vrai bucket Supabase) : tout fonctionne comme dans `tech.md` §6. Points à confirmer ou à améliorer :

- **URL signée ou proxy ?** Le ticket 027 parle d'« URL signée » ; `tech.md` §6 et le back décrivent un proxy binaire (`GET /documents/{id}/download`). Le front suit `tech.md` (décision G1) et n'utilise jamais `fileUrl`. Rien à changer si le proxy est bien le choix voulu.
- **Formation archivée** : le front rend les documents en lecture seule (G3), mais le back accepte encore le dépôt et la suppression sur une formation archivée. Souhaites-tu les refuser côté back (`409` / `403`) ?
- **`uploadedBy` expose trop au stagiaire** : chaque `DocumentResponse` contient l'utilisateur complet (`email`, `createdAt`, `emailNotificationsEnabled`, `isActive`…). Un stagiaire reçoit donc l'e-mail du formateur et de la chargée de formation qui ont déposé le document, alors que le front n'affiche que « Envoyé par Prénom Nom ». Pour la vie privée (D31, même sujet que l'e-mail des co-inscrits, `tech.md` §5), pourrait-on renvoyer seulement `id`, `prenom` et `nom` ? Le front n'a besoin que de ces trois champs (et de l'`id`, pour savoir si le formateur est l'auteur du dépôt).
- **`fileUrl`** : c'est l'adresse brute du stockage (bucket privé, inutilisable par un navigateur). Elle fuit le nom du bucket et le chemin ; la retirer de `DocumentResponse` serait plus propre si rien ne l'utilise.
- **Double barre dans `fileUrl`** : si `SUPABASE_URL` se termine par `/`, l'adresse contient `//storage/...`. Une normalisation dans `SupabaseConfig` (retirer la barre finale) évite le piège.
- **Erreur de configuration du stockage** : une `SUPABASE_URL` mal formée ou pointant sur `/rest/v1/` donne `502 « Service de stockage indisponible »` ; la vraie cause (`PGRST125`, hôte inconnu…) n'est que dans les logs. À mentionner dans ta documentation de développement local : `SUPABASE_URL` = URL du projet seule (`https://<projet>.supabase.co`), clé `service_role`, bucket privé `adac-documents`.
