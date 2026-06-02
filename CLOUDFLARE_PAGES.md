# Cloudflare Pages - Outil de planification des activites de l'ATDA ZC

## Compatibilite du projet

Le projet est compatible avec Cloudflare Pages avec les parametres suivants :

- Framework : `Vite`
- Build command : `npm run build`
- Output directory : `dist`
- Root directory : vide ou racine du projet
- Node version recommandee : `20`

## 1. Creer un compte Cloudflare

1. Aller sur [Cloudflare](https://dash.cloudflare.com/sign-up).
2. Creer un compte gratuit.
3. Confirmer l'adresse email.
4. Se connecter au tableau de bord Cloudflare.

## 2. Creer un projet Cloudflare Pages

1. Ouvrir le menu `Workers & Pages`.
2. Cliquer sur `Create application`.
3. Choisir `Pages`.
4. Cliquer sur `Connect to Git`.
5. Autoriser Cloudflare a acceder au depot GitHub contenant le projet.
6. Selectionner le depot `outil-planification-atda-zc`.

## 3. Configurer le build

Utiliser ces valeurs :

- Framework preset : `Vite`
- Build command : `npm run build`
- Build output directory : `dist`
- Root directory : laisser vide ou pointer sur la racine du projet
- Environment variables : aucune obligatoire pour la version actuelle

Si Cloudflare demande une version Node, utiliser :

- `20`

## 4. Lancer le deploiement

1. Valider la configuration.
2. Cliquer sur `Save and Deploy`.
3. Attendre la fin du build.
4. Ouvrir l'URL Cloudflare Pages generee.

## 5. Tester l'application apres deploiement

### Verification generale

1. Ouvrir l'application en ligne.
2. Verifier que l'Accueil s'affiche correctement.
3. Verifier que la navigation React fonctionne sans erreur.
4. Verifier que les routes internes continuent de s'ouvrir normalement.

### Verification PWA

1. Ouvrir les outils de developpement du navigateur.
2. Verifier que `manifest.webmanifest` est charge.
3. Verifier que `sw.js` est servi correctement.
4. Verifier que les icones sont disponibles :
   - `/icons/icon-192.png`
   - `/icons/icon-512.png`
   - `/icon.svg`
5. Verifier que le navigateur propose l'installation de l'application.

### Verification Google Sheets

1. Aller dans `Parametres`.
2. Cliquer sur `Tester la connexion Google Sheets`.
3. Verifier que le test retourne un succes.
4. Verifier que l'URL Apps Script utilisee est bien :
   `https://script.google.com/macros/s/AKfycby-egUO-p3p1tui9ZdIJZN3WT488D19aSTdcJpuG56iuec_ITRan0EJbdTDf7XeZUwj/exec`

### Verification synchronisation automatique

1. Ouvrir `Donnees globales`.
2. Ajouter une activite test.
3. Attendre la synchronisation automatique.
4. Verifier dans Google Sheets que l'activite apparait.
5. Modifier ensuite cette activite.
6. Verifier la mise a jour dans Google Sheets.

## 6. Verification importante

La synchronisation Google Sheets ne depend pas de `localhost`.
L'application utilise directement l'URL Web App Apps Script configuree dans :

- [src/services/googleSheetsConfig.js](/C:/Users/Lenovo/Downloads/outil-planification-atda-zc/outil-planification-atda-zc/src/services/googleSheetsConfig.js)

Valeurs actuellement en place :

- Web App URL :
  `https://script.google.com/macros/s/AKfycby-egUO-p3p1tui9ZdIJZN3WT488D19aSTdcJpuG56iuec_ITRan0EJbdTDf7XeZUwj/exec`
- API Key :
  `ATDA_ZC_2026_SECRET`
- Google Sheets active :
  `true`

## 7. Checklist apres deploiement

- ouvrir l'application en ligne
- tester Accueil
- tester Donnees globales
- tester Parametres
- tester `Tester la connexion Google Sheets`
- ajouter une activite test
- verifier la synchronisation automatique dans Google Sheets
- tester l'installation PWA
- tester sur telephone

## 8. Conseils pratiques

- privilegier le plan gratuit Cloudflare Pages pour eviter les couts sur un usage leger
- redeployer l'application si l'URL Apps Script ou la cle API change
- verifier apres chaque redeploiement que `sw.js` et le manifeste sont bien servis
