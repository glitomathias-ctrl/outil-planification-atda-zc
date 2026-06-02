# Modele Google Sheets

Ce document decrit la structure attendue du classeur Google Sheets pour la future synchronisation de l'application **Outil de planification des activites de l'ATDA ZC**.

## Classeur attendu

Le classeur doit contenir au minimum les feuilles suivantes :

1. `Activites`
2. `Directions`
3. `Referentiels`
4. `SyncLogs`

## Feuille `Activites`

Colonnes attendues, dans cet ordre :

1. `id`
2. `direction`
3. `activite`
4. `tache`
5. `responsable`
6. `dateDebut`
7. `dateFin`
8. `niveauExecution`
9. `financement`
10. `lieu`
11. `semaine`
12. `mois`
13. `trimestre`
14. `semestre`
15. `annee`
16. `createdAt`
17. `updatedAt`
18. `syncedAt`
19. `syncStatus`
20. `isDeleted`

Usage :
- feuille principale de stockage des activites
- supporte l'ajout, la modification et la suppression logique
- `isDeleted` doit rester `false` tant que la ligne est active

## Feuille `Directions`

Colonnes attendues, dans cet ordre :

1. `sigle`
2. `nomComplet`
3. `couleur`
4. `actif`

Usage :
- liste officielle des directions
- permet de gerer l'affichage, les filtres et les cartes de l'interface

## Feuille `Referentiels`

Colonnes attendues, dans cet ordre :

1. `type`
2. `valeur`
3. `ordre`
4. `actif`

Usage :
- stockage des niveaux d'execution
- stockage des sources de financement
- stockage de futurs referentiels complementaires

Exemples de `type` :
- `niveauExecution`
- `financement`
- `responsable`

## Feuille `SyncLogs`

Colonnes attendues, dans cet ordre :

1. `id`
2. `action`
3. `date`
4. `statut`
5. `message`
6. `nombreLignes`

Usage :
- journaliser les synchronisations et les operations Apps Script
- suivre les erreurs et les volumes traites

## Recommandations

- Conserver exactement les noms de feuilles et de colonnes ci-dessus.
- Placer les entetes sur la premiere ligne de chaque feuille.
- Garder une seule ligne d'entete par feuille.
- Ne pas supprimer physiquement les lignes d'activites cote synchronisation : utiliser `isDeleted = true`.
- Utiliser un format date/heure ISO quand possible pour `createdAt`, `updatedAt` et `syncedAt`.
