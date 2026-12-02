# BATILIA — Application mobile

Application Android React Native avec Expo Router et TypeScript. Le projet suit une organisation Feature-Based + MVVM ; plusieurs écrans restent des squelettes de navigation et le backend est externe.

##  Lancer le backend web
###  Configurer `backend/.env`

Copier `.env.example` en `.env`, puis renseigner au minimum :

1. Installer Node.js, npm, Android Studio et le SDK Android, puis démarrer un émulateur ou connecter un appareil Android.
2. Installer les dépendances : `npm install`.
3. Copier `.env.example` vers `.env` et renseigner `EXPO_PUBLIC_API_URL` avec l'adresse HTTPS de l'API accessible par l'appareil.
4. Lancer la compilation et l'application Android : `npm run android`. Pour utiliser Expo Go à la place, lancer `npx expo start --android`.

Pour un backend local sur l'émulateur Android, l'adresse de l'ordinateur est `10.0.2.2` et non `localhost`. Android peut bloquer le HTTP non chiffré dans une application compilée ; utilisez HTTPS. `EXPO_PUBLIC_APP_URL` reste facultative pour le lien externe proposé aux profils sans accès mobile.

L'identifiant Android généré pour le développement est `com.troislmsolutions.crmbatimentmobile` ; il doit être confirmé avant une publication.

Vérifications : `npm run typecheck`, `npm run lint`, `npm test` (tous les tests), `npm run test:access`, `npm run test:notifications` et `npx expo export --platform android`.

## Paquets à installer après un pull

```
npx expo install expo-notifications expo-camera expo-print expo-image-manipulator react-dom react-native-web @expo/metro-runtime
```
(versions alignées sur le SDK ; sans eux, `npx expo start` refuse les plugins d’`app.json`).

Tests : `npm test` (tous les fichiers `*.test.ts`).

## Notifications push

- Paquet : `npx expo install expo-notifications` (version alignée sur le SDK).
- Expo Go sur Android ne reçoit pas les push (SDK 53 et plus) : la liste, le compteur et « marquer comme lu » marchent quand même. Pour tester le push, construire une APK de développement (`eas build --profile development --platform android`, avec un projet Firebase pour Android).
- L’identifiant du projet EAS est lu dans `app.json` (`extra.eas.projectId`, ajouté par `eas init`) ou dans `EXPO_PUBLIC_EAS_PROJECT_ID`.
- À la déconnexion, le téléphone est désinscrit (`DELETE /mobile/appareils/:jeton`) avant l’effacement de la session.

.env
DATABASE_URL=postgresql://postgres:VOTRE_MOT_DE_PASSE@localhost:5432/crm_batiment
JWT_SECRET=une-longue-chaine-aleatoire
APP_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173,http://localhost:8081

> `CORS_ORIGINS` n'est utile que pour tester le mobile dans un navigateur (Expo web, port 8081).

### Première installation

```bash
cd backend
pnpm install
pnpm db:reset     # base de TEST uniquement : efface tout et applique la migration
pnpm db:seed      # entreprise, catalogue et comptes de test
```

PostgreSQL avec Docker (facultatif) : `docker compose up -d` dans le dossier `backend`.

###  Démarrer le backend

```bash
cd backend
pnpm dev
```

## Configurer le mobile

Créer `.env` à la racine du projet mobile :

.env
# navigateur (touche w)
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1

# téléphone (Expo Go) : utiliser cette ligne à la place
# EXPO_PUBLIC_API_URL=http://192.168.1.12:3000/api/v1


Règles :
- l'adresse se termine **toujours** par `/api/v1`
- **jamais** de `DATABASE_URL`, mot de passe ou clé dans ce fichier : tout ce qui commence par `EXPO_PUBLIC_` est lisible dans l'application
- après chaque modification du `.env`, relancer avec `npx expo start -c`

---

## 4. Lancer le mobile

Première installation :

```bash
npm install
npm run typecheck
```

Démarrage :

```bash
npx expo start -c
```

- Téléphone : scanner le QR code avec Expo Go
- Navigateur : touche `w`
- Émulateur Android : touche `a`

---

## Se connecter

Comptes créés par `pnpm db:seed` (mots de passe de test, **jamais en production**) :

| Rôle | Email | Mot de passe |
|---|---|---|
| ADMIN | admin@batiment-pro.fr | Admin@2026! |
| TECHNICO | technico@batiment-pro.fr | Technico@2026! |
| ASSISTANTE | assistante@batiment-pro.fr | Assistante@2026! |
| CHEF_CHANTIER | chef@batiment-pro.fr | Chef@2026! |
| SOUS_TRAITANT | soustraitant@batiment-pro.fr | Soustraitant@2026! |
| FOURNISSEUR | fournisseur@batiment-pro.fr | Fournisseur@2026! |

---
