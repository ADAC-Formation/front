# Décisions — e-mails du portail (NOTES-28 à 30, NOTES-40)

Décisions prises avec Manon (`/grill-me-with-docs`, 2026-11-30). Tickets : NOTES-28 (#99), NOTES-29 (#100), NOTES-30 (#101),
NOTES-40 (#112). Contexte : `points-pour-charlotte.md` Q17 et Q21, `procedures-adac.md` (A40), questions I5 et I6 à l'ADAC
(sans réponse au 2026-11-30). Numérotation propre à ce thème : M1, M2…

## M1 — Périmètre : les e-mails déclenchés par un événement du portail, maintenant
- Date : 2026-11-30
- **Décision** (Manon) : on construit maintenant les e-mails déclenchés par un événement du portail (nouveau message, relance
  des pièces comprise ; nouveau document ; inscription), avec nos propres textes. Les e-mails planifiés de l'ADAC (convocation
  à J-21, relances de l'évaluation à chaud, évaluation à froid à 6 mois) et l'accord pour être recontacté attendent les
  réponses de l'ADAC (I5, I6).
- **Pourquoi** : ces e-mails ne doublent aucun envoi manuel connu de l'ADAC et n'ont besoin d'aucune de ses réponses ; les
  e-mails planifiés risquent de doubler ce que l'ADAC envoie déjà à la main, et l'accord pour être recontacté est peut-être
  déjà demandé sur la fiche d'inscription.
- **Alternatives écartées** : ajouter tout de suite l'accord pour être recontacté et les conditions (risque de le demander
  deux fois) ; construire aussi les e-mails planifiés avec des textes provisoires (gros travail côté back, doublons
  possibles) ; tout attendre de l'ADAC.

## M2 — Chaque notification de la cloche part aussi par e-mail, pour tous les rôles
- Date : 2026-11-30
- **Décision** (Manon) : règle unique : toute notification créée par le back (`NEW_MESSAGE`, `DOCUMENT_UPLOADED`, et le futur
  type d'inscription) part aussi par e-mail à son destinataire, quel que soit son rôle et sans réglage (Q17, P7). La relance
  des pièces manquantes (G37) reçoit donc son e-mail sans rien changer au front ni au contrat : réponse (1) à Q21, NOTES-40.
- **Pourquoi** : une seule règle, facile à expliquer et à tester ; aucun nouvel endpoint ; le back sait déjà où il crée les
  notifications.
- **Alternatives écartées** : pas d'e-mail pour les messages ordinaires (le back devrait distinguer une relance : nouveau
  champ sur `POST /messages/send` ou endpoint `POST /formations/{id}/relance-documents`, changement de contrat) ; e-mails
  réservés aux stagiaires.
- **Limite connue** : une conversation active envoie un e-mail par message (voir la suite des décisions).
- **Exception ponctuelle (2026-11-30, V9 de `decisions-cv-formateurs.md`)** : la notification d'un dépôt dans les
  qualifications d'un formateur reste dans la cloche, sans e-mail. Seul ce type est concerné ; la règle vaut pour tous les autres.

## M3 — Contenu de l'e-mail : le texte de la cloche et un lien vers le portail
- Date : 2026-11-30
- **Décision** (Manon) : l'e-mail reprend le texte de la notification (« Nouveau message de Prénom Nom », « Nouveau document
  déposé : fichier.pdf »…), un bouton « Ouvrir le portail » vers la page concernée, et la signature de l'ADAC. Le corps des
  messages n'y figure jamais, la relance comprise : la liste des pièces se lit dans le portail.
- **Pourquoi** : aucune donnée personnelle ne quitte le portail par e-mail ; les réponses restent dans la messagerie (trace
  Qualiopi) au lieu de partir en réponse à l'e-mail.
- **Alternatives écartées** : joindre le corps du message (lisible sans se connecter, mais contenu personnel par e-mail et
  réponses hors portail) ; un texte générique sans expéditeur ni nom de fichier (trop vague pour donner envie d'ouvrir).

## M4 — Pas de deuxième e-mail tant que la notification précédente n'est pas lue
- Date : 2026-11-30
- **Décision** (Manon) : la notification est toujours créée, mais l'e-mail n'est pas envoyé si le destinataire a déjà une
  notification **non lue** (et non retirée de la cloche) du même type pour la même chose : même expéditeur pour un message,
  même formation pour un document, même formation pour une inscription. Un seul e-mail par « vague » jusqu'à ce qu'il ouvre
  le portail.
- **Pourquoi** : règle M2 sans inonder la boîte d'une conversation active ou d'un dépôt de plusieurs fichiers ; logique du
  back seulement, sans schéma ni ordonnanceur.
- **Alternatives écartées** : un e-mail par notification (bruyant) ; un récapitulatif quotidien (ordonnanceur et marqueur
  « envoyé » en base, relance reçue jusqu'à un jour plus tard).

## M5 — Inscription : notification `FORMATION_ENROLLED` (cloche et e-mail), toujours envoyée
- Date : 2026-11-30
- **Décision** (Manon) : quand la chargée de formation inscrit un stagiaire (`POST /formations/{id}/inscriptions`, création
  d'un stagiaire avec `formationIds`), le back crée une notification d'un nouveau type `FORMATION_ENROLLED` (« Vous êtes
  inscrit(e) à la formation « Titre » du jj/mm/aaaa »), qui suit M2 à M4 : cloche et e-mail avec un lien vers la formation.
  Envoyée **à chaque fois**, même à un compte jamais activé (il reçoit alors aussi son code d'activation). Rien à la
  désinscription (J9 inchangé pour ce cas). Texte provisoire, à remplacer par celui de l'ADAC (I5). Remplace J9 pour
  l'inscription et reprend l'idée reportée de `future-implementation-ideas.md`.
- **Pourquoi** : une seule règle pour tous les comptes ; le stagiaire garde la trace de chaque inscription, même s'il active
  son compte plus tard.
- **Technique** : `notifications.type` est un `VARCHAR(50)` libre : pas de migration. Le front range déjà un type inconnu
  dans « other » (`notificationTargets.js`) ; le lien vers la formation passe par `entityType = FORMATION`.
- **Alternatives écartées** : ne rien envoyer à un compte jamais activé (le lien mène à une connexion qu'il ne peut pas
  encore faire, mais Manon préfère la règle unique) ; un e-mail seul sans notification (casse la règle M2).

## M6 — Création du compte : l'e-mail d'activation devient un e-mail de bienvenue
- Date : 2026-11-30
- **Décision** (Manon) : pas de nouvel e-mail ; celui qui part déjà à chaque création de compte (formulaire et import Excel,
  « Votre code d'activation ADAC ») est enrichi : à quoi sert le portail, le code, un bouton vers la page d'activation
  (`/activate?email=…` prérempli, Q2), la durée de validité du code, et la signature de l'ADAC (M7). Couvre la tâche
  « e-mail à la création du compte » de NOTES-30.
- **Constat** : le code expire au bout de **30 minutes** (`ActivationServiceImpl.TOKEN_TTL`). L'e-mail le dit et indique
  qu'un nouveau code se demande depuis la page d'activation (« Renvoyer le code »). La durée elle-même n'est pas changée ici.
- **Pourquoi** : un seul e-mail pour un seul événement ; le compte n'a rien d'utile à dire avant son activation.
- **Alternatives écartées** : garder l'e-mail tel quel ; un deuxième e-mail de bienvenue en même temps que le code.

## M7 — Gabarit commun et signature « service formation » (charte 2023)
- Date : 2026-11-30
- **Décision** (Manon) : tous les e-mails du portail (activation, réinitialisation, notifications) partagent un gabarit
  terminé par le bloc de signature de la charte : la devise « Accompagner, Dynamiser, Agir, Créer, le social autrement »,
  « Le service formation de l'ADAC » en rouge (à la place d'un nom et d'une fonction : l'envoi est automatique), l'adresse
  du siège et le téléphone (mêmes valeurs que `legalInfo.js`), adac@adac.asso.fr, la ligne « E-mail automatique du portail :
  merci de ne pas y répondre, écrivez-nous depuis la messagerie du portail », et une courte mention de confidentialité
  rédigée par nous (texte soumis à Manon avec le plan). L'e-mail des retours (`sendFeedbackEmail`, U15) n'est pas touché :
  il ne part qu'en interne.
- **Technique** : polices système dans l'e-mail (Lato, Avenir et Abadi ne s'embarquent pas, D31) ; texte en `#1f2629`,
  jamais en gris `#949598` (2,9:1, WCAG) ; rouge `#cc3d34` pour les titres et le bloc.
- **Pourquoi** : la charte demande ce bloc sur chaque e-mail ; un envoi automatique n'a pas de personne à signer.
- **Alternatives écartées** : attendre le texte de confidentialité de l'ADAC ; un pied de page minimal.

## M8 — Le front n'annonce pas l'e-mail
- Date : 2026-11-30
- **Décision** (Manon) : aucun texte du front ne dit qu'un e-mail part (boîte de relance, inscription, dépôt, message). Le
  seul changement d'interface est le nouveau type `FORMATION_ENROLLED` dans la cloche et l'historique. La phrase du profil
  (« Les e-mails du portail (formations, documents, messages) vous sont toujours envoyés », P7) suffit. La tâche de NOTES-40
  « dire dans la boîte de relance que l'e-mail part aussi » est abandonnée.
- **Pourquoi** : M4 peut sauter un e-mail ; promettre un envoi qui n'a pas toujours lieu serait faux.
- **Alternatives écartées** : une phrase dans la boîte de relance et à l'inscription ; seulement dans la boîte de relance.

## M9 — La relance des pièces suit M4 comme les autres messages
- Date : 2026-11-30
- **Décision** (Manon) : la relance (G37) reste un message ordinaire. Si le stagiaire a encore une notification non lue
  « Nouveau message de » la même personne, l'e-mail de la relance est sauté (M4). Limite acceptée.
- **Pourquoi** : le stagiaire a déjà reçu un e-mail pour le message non lu, et la relance arrive dans la même conversation ;
  aucun changement de contrat, aucun changement du front.
- **Alternatives écartées** : un indicateur « relance » sur `POST /messages/send` pour forcer l'e-mail (contrat modifié,
  front à rebrancher) ; une fenêtre de temps à la place de « non lue » (colonne `emailed_at`, migration).

## M10 — Retour à la page demandée après la connexion
- Date : 2026-11-30
- **Décision** (Manon) : `RequireAuth` transmet le chemin demandé à `/login` (état du routeur, jamais le stockage du
  navigateur, D31) ; après la connexion, l'utilisateur y est conduit. Seuls les chemins internes sont acceptés (un seul `/`
  en tête, ni `//` ni URL complète) pour éviter une redirection ouverte. Si son rôle ne peut pas voir la page, les gardes
  existantes s'appliquent.
- **Pourquoi** : le lien d'un e-mail (M3) doit mener à la formation ou à la conversation, même quand on n'est pas connecté ;
  sinon on arrive sur l'accueil.
- **Alternatives écartées** : garder l'arrivée sur l'accueil (le lien ne servirait qu'à ouvrir le portail).

## M11 — Aucun e-mail à un compte suspendu
- Date : 2026-11-30
- **Décision** (Manon) : un compte suspendu (inactif après une activation) ne reçoit plus d'e-mail de notification ; la
  notification reste enregistrée. Un compte jamais activé continue de les recevoir (M5). Même définition de « suspendu »
  que les inscriptions et le message groupé du back.
- **Pourquoi** : un stagiaire suspendu mais encore inscrit recevait les e-mails des documents déposés sur sa formation, sur
  un portail où il ne peut plus se connecter (relevé à la relecture du back).
- **Alternatives écartées** : garder l'envoi ; ne plus créer la notification du tout (elle ne gêne pas et redevient utile
  si le compte est réactivé).
