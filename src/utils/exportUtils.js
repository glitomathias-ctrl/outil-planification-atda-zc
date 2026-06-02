import * as XLSX from 'xlsx';

function getVisibleActivities(activities = []) {
  return activities.filter((activity) => !activity?.isDeleted);
}

function buildActivityRows(activities = []) {
  return getVisibleActivities(activities).map((activity) => ({
    Direction: activity.direction,
    Activite: activity.activite,
    Tache: activity.tache,
    Responsable: activity.responsable,
    'Date debut': activity.dateDebut,
    'Date fin': activity.dateFin,
    "Niveau d'execution": activity.niveauExecution,
    'Source financement': activity.financement,
    Lieu: activity.lieu,
    Semaine: activity.semaine,
    Mois: activity.mois,
    Trimestre: activity.trimestre,
    Semestre: activity.semestre,
    Annee: activity.annee,
    Synchronisation: activity.syncStatus
  }));
}

function appendSheet(workbook, rows, sheetName) {
  const worksheet = XLSX.utils.json_to_sheet(rows.length ? rows : [{}]);
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
}

export function exportActivitiesToExcel(activities, filename = 'Donnees_Globales_ATDA_ZC.xlsx') {
  const workbook = XLSX.utils.book_new();
  appendSheet(workbook, buildActivityRows(activities), 'Activites');
  XLSX.writeFile(workbook, filename);
}

export function exportDirectionToExcel(direction, activities) {
  const filename = `Activites_${direction}_ATDA_ZC.xlsx`;
  const workbook = XLSX.utils.book_new();
  const scopedActivities = getVisibleActivities(activities).filter((activity) => activity.direction === direction);
  appendSheet(workbook, buildActivityRows(scopedActivities), direction);
  XLSX.writeFile(workbook, filename);
}

export function exportRecapToExcel(summaryData = [], detailData = []) {
  const workbook = XLSX.utils.book_new();
  const summaryRows = summaryData.map((row) => ({
    Direction: row.label,
    Total: row.totalActivities,
    Executees: row.executedActivities,
    Planifiees: row.plannedActivities,
    'NP executees': row.nonPlannedExecutedActivities,
    'Non executees': row.nonExecutedActivities,
    "Taux d'execution": `${row.executionRate}%`
  }));

  const detailRows = buildActivityRows(detailData);

  appendSheet(workbook, summaryRows, 'Synthese');
  appendSheet(workbook, detailRows, 'Detail');
  XLSX.writeFile(workbook, 'Recapitulatif_ATDA_ZC.xlsx');
}

export function exportStatsToExcel(statsData = {}) {
  const workbook = XLSX.utils.book_new();

  const directionRows = (statsData.directionStats || []).map((row) => ({
    Direction: row.label,
    Total: row.totalActivities,
    Executees: row.executedActivities,
    Planifiees: row.plannedActivities,
    'NP executees': row.nonPlannedExecutedActivities,
    'Non executees': row.nonExecutedActivities,
    "Taux d'execution": `${row.executionRate}%`
  }));

  const statusRows = (statsData.statusStats || []).map((row) => ({
    Statut: row.label,
    Total: row.value
  }));

  const fundingRows = (statsData.fundingAnalysis || []).map((row) => ({
    'Source de financement': row.label,
    'Total activites': row.totalActivities,
    Executees: row.executedActivities,
    "Taux d'execution": `${row.executionRate}%`
  }));

  const executionRows = (statsData.executionRateByDirection || []).map((row) => ({
    Direction: row.label,
    'Taux d execution': `${row.executionRate}%`,
    Executees: row.executedActivities,
    Total: row.totalActivities
  }));

  appendSheet(workbook, directionRows, 'Par direction');
  appendSheet(workbook, statusRows, 'Par statut');
  appendSheet(workbook, fundingRows, 'Par financement');
  appendSheet(workbook, executionRows, 'Taux execution');
  XLSX.writeFile(workbook, 'Statistiques_ATDA_ZC.xlsx');
}

export function exportRowsToExcel(rows, filename = 'export.xlsx', sheetName = 'Export') {
  const workbook = XLSX.utils.book_new();
  appendSheet(workbook, rows, sheetName);
  XLSX.writeFile(workbook, filename);
}
