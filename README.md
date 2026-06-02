# Outil de planification des activites de l'ATDA ZC

Application web/mobile React + Vite pour la planification, le suivi, les recapitulatifs, les statistiques et la synchronisation Google Sheets des activites de l'ATDA Zou-Couffo.

## Objectif

Fournir une application moderne, responsive et installable en PWA pour :

- planifier les activites par direction
- suivre l'execution des activites
- produire des recapitulatifs periodiques
- visualiser des statistiques dynamiques
- synchroniser les donnees locales avec Google Sheets via Apps Script

## Fonctionnalites principales

- tableau de bord d'accueil premium par direction
- pages directionnelles operationnelles
- gestion globale des activites avec filtres, KPI et tableau interactif
- recapitulatif par semaine, mois, trimestre, semestre et annee
- statistiques avec graphiques et tableaux d'analyse
- export Excel
- export / import JSON
- localStorage pour le mode local et hors ligne
- synchronisation manuelle et automatique avec Google Sheets
- suppression logique des activites
- mode PWA installable sur mobile et ordinateur

## Pages disponibles

- `Accueil`
- `Donnees globales`
- `Recapitulatif`
- `Statistiques`
- `Parametres`
- `DirectionPage` pour chaque direction

## Synchronisation Google Sheets

L'application est deja connectee a une Web App Google Apps Script et peut :

- tester la connexion
- charger les activites distantes
- synchroniser les activites locales
- relancer automatiquement la synchronisation en cas de retour en ligne

Configuration actuelle :

- Web App Apps Script : configuree dans [src/services/googleSheetsConfig.js](/C:/Users/Lenovo/Downloads/outil-planification-atda-zc/outil-planification-atda-zc/src/services/googleSheetsConfig.js)
- Google Sheets : `Activites`, `Directions`, `Referentiels`, `SyncLogs`

## Important sur l'API_KEY

L'`API_KEY` actuellement presente dans le code sert de barriere simple pour l'appel Apps Script, mais ce n'est pas une securite forte.

Points importants :

- elle ne remplace pas une vraie authentification
- elle peut etre lue cote client si le depot est public
- si le projet devient plus sensible, il faudra renforcer la securite cote Apps Script et la strategie d'acces

## PWA

L'application est preparee comme PWA :

- installable sur mobile et desktop
- manifeste configure
- service worker actif en production
- cache de base pour fonctionnement hors ligne
- reprise automatique de la synchronisation au retour en ligne

## Installation locale

```bash
npm install
```

## Lancement en local

```bash
npm run dev
```

Application disponible en general sur :

- `http://127.0.0.1:5173`

## Build de production

```bash
npm run build
```

## Test du build

```bash
npm run preview
```

Preview disponible en general sur :

- `http://127.0.0.1:4173`

## Deploiement Cloudflare Pages

Parametres recommandes :

- Framework : `Vite`
- Build command : `npm run build`
- Output directory : `dist`
- Root directory : racine du projet ou vide
- Node version recommandee : `20`

Guide detaille :

- [CLOUDFLARE_PAGES.md](/C:/Users/Lenovo/Downloads/outil-planification-atda-zc/outil-planification-atda-zc/CLOUDFLARE_PAGES.md)

Guide de deploiement global :

- [DEPLOIEMENT.md](/C:/Users/Lenovo/Downloads/outil-planification-atda-zc/outil-planification-atda-zc/DEPLOIEMENT.md)

## Procedure GitHub recommandee

1. Initialiser ou verifier le depot Git local.
2. Verifier que `.gitignore` exclut bien `node_modules`, `dist`, les logs et les fichiers temporaires.
3. Lancer `npm run build`.
4. Verifier les fichiers a versionner.
5. Committer le projet.
6. Pousser le depot sur GitHub.
7. Connecter ensuite le depot a Cloudflare Pages.

## Structure utile

- `src/` : code React/Vite
- `public/` : manifest, icones, service worker, assets publics
- `docs/` : documentation Apps Script et Google Sheets
- `public/legacy/` : ancienne base HTML conservee comme reference

## Precautions avant publication publique

- verifier la configuration Google Sheets
- verifier l'URL Apps Script `/exec`
- verifier la cle API
- verifier le fonctionnement PWA apres build
- verifier la synchronisation automatique sur un environnement en ligne
