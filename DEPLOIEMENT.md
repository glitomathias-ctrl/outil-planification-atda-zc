# Deploiement - Outil de planification des activites de l'ATDA ZC

## Prerequis

- Node.js 20 ou superieur recommande
- npm disponible en ligne de commande
- Acces a la Web App Google Apps Script deja configuree

## Installation des dependances

```bash
npm install
```

## Lancement en local

```bash
npm run dev
```

L'application est ensuite accessible en local sur :

- `http://127.0.0.1:5173`

## Generation du build de production

```bash
npm run build
```

Le build est genere dans le dossier `dist/`.

## Test du build en preview

```bash
npm run preview
```

La preview de production est ensuite accessible sur :

- `http://127.0.0.1:4173`

## Deploiement sur Vercel

### Methode rapide

1. Pousser le projet sur GitHub.
2. Creer un nouveau projet sur Vercel.
3. Importer le depot.
4. Verifier les parametres :
   - Framework : `Vite`
   - Build Command : `npm run build`
   - Output Directory : `dist`
5. Lancer le deploiement.

### Fichier utilise

- `vercel.json`

Ce fichier laisse passer les vrais fichiers statiques (`manifest`, `icons`, `sw.js`, assets Vite), puis redirige toutes les routes applicatives vers `index.html` pour conserver le fonctionnement SPA React.

## Deploiement sur Netlify

### Methode rapide

1. Pousser le projet sur GitHub.
2. Creer un nouveau site sur Netlify.
3. Importer le depot.
4. Verifier les parametres :
   - Build Command : `npm run build`
   - Publish Directory : `dist`
5. Lancer le deploiement.

### Fichier utilise

- `netlify.toml`

Ce fichier :

- publie le dossier `dist`
- redirige toutes les routes SPA vers `index.html`
- conserve le service worker `sw.js` avec un cache controle

## Deploiement Cloudflare Pages

### Parametres recommandes

- Framework preset : `Vite`
- Build command : `npm run build`
- Output directory : `dist`
- Root directory : vide ou racine du projet
- Node version : `20` recommandee

### Mise en place

1. Pousser le projet sur GitHub.
2. Creer un projet `Pages` dans Cloudflare.
3. Connecter le depot Git.
4. Renseigner les parametres ci-dessus.
5. Lancer le premier deploiement.

### Controle apres publication

- ouvrir l'application en ligne
- verifier les routes React
- verifier le manifeste PWA
- verifier `sw.js`
- verifier la connexion Google Sheets
- verifier la synchronisation automatique

Le deploiement Cloudflare Pages reste compatible avec la PWA car l'application est servie a la racine avec :

- `/manifest.webmanifest`
- `/sw.js`
- `/icon.svg`
- `/icons/...`

## Configuration Google Sheets deja en place

Les valeurs actuellement configurees dans [src/services/googleSheetsConfig.js](/C:/Users/Lenovo/Downloads/outil-planification-atda-zc/outil-planification-atda-zc/src/services/googleSheetsConfig.js) sont :

- Web App URL :
  `https://script.google.com/macros/s/AKfycby-egUO-p3p1tui9ZdIJZN3WT488D19aSTdcJpuG56iuec_ITRan0EJbdTDf7XeZUwj/exec`
- API Key :
  `ATDA_ZC_2026_SECRET`
- Google Sheets active :
  `true`
- Feuille principale :
  `Activites`

## Precautions Google Sheets

- Verifier que l'URL `/exec` est bien celle du deploiement actif Apps Script.
- Si le script est redeploye, recontroler l'URL de Web App.
- Si la cle API change, mettre a jour `src/services/googleSheetsConfig.js` puis redeployer l'application.
- Eviter d'exposer inutilement la cle API dans des depots publics sans rotation prevue.
- Verifier que la Web App Apps Script reste accessible avec les droits attendus.

## Compatibilite PWA

L'application est preparee pour un deploiement a la racine du domaine :

- manifeste : `/manifest.webmanifest`
- service worker : `/sw.js`
- favicon : `/icon.svg`
- icones : `/icons/...`

Le mode PWA reste compatible avec :

- localStorage
- mode hors ligne de base
- reprise automatique de la synchronisation Google Sheets au retour en ligne

## Controle final avant mise en ligne

- Tester Accueil
- Tester Donnees globales
- Tester Parametres
- Tester Google Sheets
- Tester synchronisation automatique
- Tester export Excel
- Tester installation PWA
- Tester sur telephone

## Commandes utiles

```bash
npm run dev
npm run build
npm run preview
```
