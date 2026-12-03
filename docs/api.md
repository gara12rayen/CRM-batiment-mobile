# API

Ce dépôt ne contient pas de backend. `src/core/api/api-client.ts` fournit un point d'entrée HTTP minimal et `api-endpoints.ts` centralise des chemins indicatifs à aligner sur l'API existante.

Configurer `EXPO_PUBLIC_API_URL` dans un fichier `.env` local à partir de `.env.example`. Les variables `EXPO_PUBLIC_*` sont intégrées à l'application mobile et ne doivent donc jamais contenir de secret. Les jetons privés doivent être conservés dans un stockage côté serveur ; les données de session sur l'appareil peuvent utiliser `src/core/storage/secure-storage.ts`.

Utiliser une URL HTTPS accessible depuis Android. Pour un serveur local, `localhost` désigne l'appareil ; l'émulateur Android utilise `10.0.2.2` pour accéder à l'ordinateur hôte. Le HTTP en clair peut être bloqué par Android.

Le client ajoute le jeton d'accès conservé dans le Secure Store à chaque requête authentifiée.

## Session longue et reconnexion silencieuse

| Méthode | Route | Usage |
|---|---|---|
| POST | `/auth/login` (en-tête `X-Client: mobile`) | renvoie aussi `refreshToken` (session de 60 jours, `MOBILE_REFRESH_JOURS`) |
| POST | `/auth/refresh` `{ refreshToken }` | nouveau jeton d'accès + NOUVEAU `refreshToken` (l'ancien ne marche plus) |
| POST | `/auth/logout` `{ refreshToken, jetonPush }` | révoque la session longue et retire le push du téléphone (route publique) |

- Toutes les requêtes envoient `X-Client: mobile` et `X-Appareil` (nom du téléphone, ASCII) : `src/core/api/client-headers.ts`.
- Jeton d'accès qui expire dans moins de 60 s : renouvelé avant l'envoi. Réponse `401` : un renouvellement, puis la même requête rejouée une fois.
- Un seul renouvellement à la fois (`tokenRefresh.ts`) : l'API remplace le `refreshToken` à chaque appel.
- Démarrage et retour au premier plan (`sessionService.ts`) : jeton expiré → `/auth/refresh` → `GET /auth/me`. Sans réseau, l'utilisateur reste connecté avec le profil enregistré.
- Session longue refusée (60 jours, compte désactivé, mot de passe réinitialisé) : session effacée, écran de connexion avec « Votre session a expiré » et l'email prérempli.

## Notifications (tous les rôles mobiles)

| Méthode | Route | Usage |
|---|---|---|
| GET | `/notifications?page=&limit=` | liste (les miennes, plus récentes d’abord) |
| GET | `/notifications/compteur` | `{ nonLues }` pour la pastille de la cloche |
| POST | `/notifications/:id/lue` | marquer une notification comme lue (renvoie `{ nonLues }`) |
| POST | `/notifications/tout-lire` | tout marquer comme lu |
| POST | `/mobile/appareils` | inscrire le téléphone : `{ jeton, plateforme, nom }` (jeton Expo) |
| DELETE | `/mobile/appareils/:jeton` | désinscrire le téléphone (à la déconnexion, jeton encodé) |

- Sélection multiple : l’API lit une notification à la fois, l’application envoie un appel par notification.
- Le champ `lien` est une route du site web (`/devis/42`) : `cibleMobile()` (`features/notifications/models/Notification.ts`) la traduit en écran mobile, sinon « à ouvrir sur la version web ».
- Push : la donnée `{ lien, type }` du push ouvre le même écran.

## Utilisateurs (ADMIN)

| Méthode | Route | Usage |
|---|---|---|
| GET | `/users?page=&limit=` | liste des comptes (statut, rôle, dates) |
| POST | `/users/:id/deactivate` | désactiver (effet immédiat sur les sessions) |
| POST | `/users/:id/activate` | réactiver |
| POST | `/users/:id/reset-password` | mot de passe temporaire envoyé par email (`{ emailSent }`) |

Le client signale une URL absente ou une réponse HTTP non réussie au code appelant. Les contrats de requêtes/réponses et l'authentification seront définis avec l'API réelle.

## Partie 2 — lot 2 (19/11/2026)

- Signature sur place : `GET/PUT /auth/me/signature`, `POST /devis/:id/signer-sur-place`, `POST /devis/:id/demander-signature`
- Devis IA : `POST /devis/:id/ia/proposer`, `…/ia/proposer-photo` (multipart `photos`, 3 max), `…/ia/transcrire` (multipart `audio`), `…/ia/appliquer`
- Rappel de la demande : `GET /demandes-devis/:id`, fichiers `GET /fichiers/:id/contenu` (avec le jeton)
- Accueil commercial : `GET /dashboard/commercial`, `POST /demandes-devis/:id/convertir-en-devis`
- Lecture de plan (OCR) : simulée dans `src/features/devis-ia/services/planOcr.service.ts` (aucune route API pour l’instant)

## Partie 2 (fin) et partie 3 — 24/11/2026

- Demandes de devis : `GET /demandes-devis` (statuts, source=TERRAIN, search), `GET /demandes-devis/:id`, `POST …/prendre-en-charge|qualifier|perdre|reouvrir`, `POST …/convertir-en-devis`
- Brouillon du chef : `POST /devis/brouillon-chef`
- Fiche chantier : `GET/PATCH /chantiers/:id`, `POST /chantiers/:id/demarrer|suspendre|reprendre|terminer` ; sous-traitant : `GET /portail/sous-traitant/chantiers(/:id)`
- Photos et rapports : `GET/POST /chantiers/:id/photos`, `DELETE …/photos/:id`, `GET/POST /chantiers/:id/rapports`, `DELETE …/rapports/:id`
- Prospect terrain : `GET/POST /prospects-terrain`, `POST /prospects-terrain/:id/fichiers`
- SAV : `GET /sav`, `GET /sav/chantiers`, `POST /sav`, `POST /sav/:id/photos`
- Livraisons : `GET /commandes-fournisseur(/:id)`, `POST /ocr/bon-livraison`, `POST /commandes-fournisseur/:id/receptions`, `POST /receptions/:id/fichiers`
- Facture fournisseur : `POST /ocr/facture-fournisseur`, `POST /depenses`
- Envoi différé : `src/core/offline/fileEnvoi.ts` (file gardée sur le téléphone, clé Idempotency-Key par envoi)

## Partie 4 — administrateur (30/11/2026, branché sur l’API)

| Écran | Routes |
|---|---|
| Accueil admin (5 indicateurs) | `GET /dashboard` ; détail : `GET /devis?statuts=SIGNE`, `GET /factures?statuts=ENVOYEE`, `GET /commandes-fournisseur?statuts=CREEE,ENVOYEE,EXPEDIEE,PARTIELLE` |
| Validations | `GET /validations/compteurs` ; signatures papier : `GET /devis?statuts=SIGNE_PAPIER`, `POST /devis/:id/signature-papier/valider|rejeter` ; livraisons : `GET /receptions?statutControle=A_VERIFIER`, `POST /receptions/:id/valider|refuser` ; factures : `GET /depenses?statut=BROUILLON`, `POST /depenses/:id/valider|refuser` |
| Installations déléguées | `GET /installations(?etape=|enRetard=true)`, `GET /installations/compteurs`, `GET /installations/:id`, `GET /installations/installateurs`, `POST …/attribuer`, `…/relancer`, `…/dates/accepter`, `…/pv/valider`, `…/pv/rejeter`, `…/signalements/:sid/traiter`, `…/signalements/:sid/sav`, `…/cloturer` |

- Refus : un seul composant `MotifModal` (motif obligatoire, 1000 caractères) pour tous les refus.
- Installations : seulement si `company.modeInstallation` vaut `REGIE` ou `LES_DEUX` (`GET /auth/me`).

## Outils partie 1 (Mohamed) — réels

- QR code : `src/shared/qr` (expo-camera). Format de l’API **inchangé** : `BATIFLOW:DEV:<id>:<version>:<code>` et `BATIFLOW:PV:<id>:<code>`, puis `GET /devis/verifier-qr?contenu=`.
- Scan multi-pages : `src/shared/scan` (une photo recadrée par page → un PDF avec expo-print, 10 pages max).
- Devis signé sur papier : `POST /devis/:id/signature-papier` (multipart `fichier` + `latitude`/`longitude`) → `SIGNE_PAPIER`, validé par l’admin.
- Photos : toutes compressées sous 500 Ko (`compresserPhoto`, expo-image-manipulator).
- Autorisation refusée : `src/shared/permissions` (message + « Ouvrir les réglages »).
- Envoi d’un document signé réutilisable : `useEnvoiScan` + `EnvoiPages` (pages → PDF → envoi avec la position, clé d’idempotence liée aux pages). Utilisé par le devis signé ; réutilisable pour le PV.

## Notes vocales — 30/11/2026

- `NoteVocaleEnregistreur` (pause / reprise, temps restant, arrêt automatique à 5 min, réécoute avec lecture / pause / arrêt et barre de progression). Utilisé par le prospect terrain et le devis IA.
- Notifications `INSTALLATION_*` (sans lien web) : ouvrent « Installations déléguées » pour le bureau.

## Onglets Factures, Planning, Validation, Heures, Photos — 30/11/2026

- Factures (ADMIN, TECHNICO, consultation) : `GET /factures?statuts=&search=`, `GET /factures/:id`, `GET /factures/:id/pdf`. Création, envoi, encaissement : web.
- Planning (chef) : `GET /planning?du=&au=` (une semaine, tâches datées + indisponibilités des sous-traitants).
- Validation (chef) : `GET /pointages?statut=SOUMIS`, `POST /pointages/valider {ids}`, `POST /pointages/:id/refuser {motif}` ; `GET /chantiers/:id/photos?statut=EN_ATTENTE`, `POST …/photos/valider {ids}`, `POST …/photos/masquer {ids, motif}` ; `GET /chantiers/:id/rapports`, `POST /rapports/:id/valider`, `POST /rapports/:id/rejeter {commentaire}`.
- Heures (sous-traitant) : `GET /portail/sous-traitant/pointages?mois=`, `POST /portail/sous-traitant/pointages`, `DELETE …/:id` (pas encore validé).
- Photos (sous-traitant) : `GET /portail/sous-traitant/photos?mois=`, `POST /portail/sous-traitant/photos` (multipart, file d’envoi hors réseau `PHOTOS_PORTAIL`), `DELETE …/:id`.

## Installateur : Mes missions — 02/12/2026

- Mes missions (`SOUS_TRAITANT` avec une fiche installateur) : `GET /installateur/missions?filtre=PROPOSEES|EN_COURS|TERMINEES`, `GET /installateur/missions/:id`.
- Réponse : `POST …/:id/accepter`, `POST …/:id/refuser {motif}`.
- Planification : `POST …/:id/dates/confirmer` (date souhaitée par le bureau), `POST …/:id/dates/proposer {date: "2026-12-05"}` (le bureau l’accepte).
- Livraisons : listées dans la mission ; « Confirmer la livraison » ouvre la réception existante (`POST /commandes-fournisseur/:id/receptions`, photo du bon et photos des articles manquants ou abîmés par `POST /receptions/:id/fichiers`).
- Étapes : `POST …/:id/etapes/:etape/photos` (multipart `photos`), `POST …/:id/avancer {etape}` ; signalement : `POST …/:id/signalements`.
- Le scan du PV signé n'est pas sur mobile : le bureau s'en occupe.
- Notifications `INSTALLATION_*` (sans lien web) : ouvrent « Mes missions » (installateur) ou « Installations déléguées » (bureau).

## Commentaires des tâches — 02/12/2026

- Bureau et chef : `GET /chantiers/:chantierId/taches/:tacheId/commentaires` (tout le bureau), `POST …` `{ texte }` (ADMIN, ASSISTANTE, CHEF_CHANTIER ; le technico lit seulement).
- Sous-traitant : `GET /portail/sous-traitant/taches/:tacheId/commentaires`, `POST …` `{ texte }`, seulement sur les tâches qui lui sont affectées (`affecteeAMoi`). Écran : fiche chantier > Mes tâches > la tâche.
- Sans réseau : le commentaire passe par la file d'envoi (`COMMENTAIRE_TACHE`, clé Idempotency-Key), il part tout seul au retour du réseau.

## Client professionnel : SIRET — 02/12/2026

- Hors API BATILIA : l'app appelle l'annuaire public de l'État `GET https://recherche-entreprises.api.gouv.fr/search?q=<SIRET>&page=1&per_page=1` (gratuit, sans clé).
- Dès 14 chiffres avec une clé valide (Luhn), l'app remplit les champs vides : raison sociale (`nom`), adresse (`adresseClient`), TVA (`tvaIntracom` = FR + clé + SIREN). Les champs déjà saisis sont gardés ; « Remplacer par les informations officielles » les écrase. Tout reste modifiable.
- Le backend vérifie toujours le SIRET et la TVA (`@IsSiret`, `@IsTvaIntracom`).
