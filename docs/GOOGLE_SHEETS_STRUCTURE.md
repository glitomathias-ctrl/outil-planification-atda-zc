# Structure Google Sheets

## Feuille cible

- Nom de la feuille : `Activites`

## Ordre exact des colonnes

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

## Rôle et type attendu de chaque colonne

- `id` : identifiant unique de l'activité. Type attendu : texte.
- `direction` : sigle de la direction porteuse. Type attendu : texte.
- `activite` : intitulé principal de l'activité. Type attendu : texte.
- `tache` : détail ou description opérationnelle. Type attendu : texte long.
- `responsable` : responsable de mise en oeuvre. Type attendu : texte.
- `dateDebut` : date de début métier. Type attendu : texte au format `YYYY-MM-DD`.
- `dateFin` : date de fin métier. Type attendu : texte au format `YYYY-MM-DD`.
- `niveauExecution` : état d'avancement. Type attendu : texte.
- `financement` : source de financement. Type attendu : texte.
- `lieu` : lieu d'exécution. Type attendu : texte.
- `semaine` : libellé calculé de semaine. Type attendu : texte.
- `mois` : libellé calculé de mois. Type attendu : texte.
- `trimestre` : libellé calculé de trimestre. Type attendu : texte.
- `semestre` : libellé calculé de semestre. Type attendu : texte.
- `annee` : année de référence. Type attendu : texte.
- `createdAt` : horodatage de création. Type attendu : texte ISO 8601.
- `updatedAt` : horodatage de dernière mise à jour. Type attendu : texte ISO 8601.
- `syncedAt` : horodatage de dernière synchronisation réussie. Type attendu : texte ISO 8601 ou cellule vide.
- `syncStatus` : état de synchronisation locale. Type attendu : texte parmi `local`, `synced`, `modified`, `error`.
- `isDeleted` : suppression logique. Type attendu : booléen (`TRUE` / `FALSE`) ou texte équivalent homogène.

## Recommandations

- Conserver la ligne 1 pour les en-têtes uniquement.
- Respecter strictement l'ordre des colonnes pour simplifier Apps Script et l'import/export.
- Éviter les formules dans la feuille `Activites` afin de préserver la cohérence avec le modèle applicatif.
