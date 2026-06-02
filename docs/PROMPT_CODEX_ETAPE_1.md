# Prompt Codex — Étape 1

Tu es un développeur senior React/Vite. Tu travailles sur l'application :

**Outil de planification des activités de l'ATDA ZC**

Le projet existe déjà avec une base React/Vite et une ancienne application HTML importée dans :

`public/legacy/index.html`

Objectif de cette étape :
- stabiliser la base React/Vite ;
- conserver le code legacy intact ;
- commencer la migration progressive vers des composants React ;
- ne pas connecter Google Sheets pour le moment.

Consignes :
1. Ne supprime pas `public/legacy/index.html`.
2. Ne casse pas la navigation actuelle.
3. Conserve les dossiers : components, pages, services, data, styles, utils.
4. Améliore progressivement les pages React.
5. Prépare le code pour la synchronisation Google Sheets.
6. L'application doit toujours fonctionner avec :

```bash
npm install
npm run dev
```

Résultat attendu : application fonctionnelle, responsive, premium, sans erreur.
