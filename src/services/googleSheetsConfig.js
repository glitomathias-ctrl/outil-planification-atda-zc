export const GOOGLE_SHEETS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycby-egUO-p3p1tui9ZdIJZN3WT488D19aSTdcJpuG56iuec_ITRan0EJbdTDf7XeZUwj/exec';
export const GOOGLE_SHEETS_API_KEY = 'ATDA_ZC_2026_SECRET';
export const GOOGLE_SHEETS_ENABLED = true;

export const SHEET_NAME = 'Activites';
export const DIRECTIONS_SHEET_NAME = 'Directions';
export const REFERENTIALS_SHEET_NAME = 'Referentiels';
export const SYNC_LOGS_SHEET_NAME = 'SyncLogs';

export const ACTIVITY_COLUMNS = [
  'id',
  'direction',
  'activite',
  'tache',
  'responsable',
  'dateDebut',
  'dateFin',
  'niveauExecution',
  'financement',
  'lieu',
  'semaine',
  'mois',
  'trimestre',
  'semestre',
  'annee',
  'createdAt',
  'updatedAt',
  'syncedAt',
  'syncStatus',
  'isDeleted'
];

export const DIRECTIONS_COLUMNS = [
  'sigle',
  'nomComplet',
  'couleur',
  'actif'
];

export const REFERENTIAL_COLUMNS = [
  'type',
  'valeur',
  'ordre',
  'actif'
];

export const SYNC_LOG_COLUMNS = [
  'id',
  'action',
  'date',
  'statut',
  'message',
  'nombreLignes'
];
