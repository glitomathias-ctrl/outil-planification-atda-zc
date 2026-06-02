import {
  getMonthLabel,
  getQuarterLabel,
  getSemesterLabel,
  getWeekLabel,
  getYearLabel
} from './dateUtils.js';

const STATUS_LABEL_MAP = {
  'PlanifiÃ©e': 'Planifiée',
  'ExÃ©cutÃ©e': 'Exécutée',
  'Non exÃ©cutÃ©e': 'Non exécutée',
  'Non planifiÃ©e exÃ©cutÃ©e': 'Non planifiée exécutée'
};

const FUNDING_LABEL_MAP = {
  'NÃ©ant': 'Néant'
};

const MONTH_LABEL_MAP = {
  'fÃ©vrier 2026': 'février 2026'
};

function toIsoStringOrFallback(value, fallback) {
  if (!value) {
    return fallback;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  return date.toISOString();
}

function normalizeLabel(value, replacements) {
  return replacements[value] || value;
}

function normalizeBoolean(value) {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') {
      return true;
    }
    if (normalized === 'false' || normalized === '') {
      return false;
    }
  }

  return Boolean(value);
}

export function buildPeriodFields(dateDebut = '') {
  return {
    semaine: getWeekLabel(dateDebut),
    mois: getMonthLabel(dateDebut),
    trimestre: getQuarterLabel(dateDebut),
    semestre: getSemesterLabel(dateDebut),
    annee: getYearLabel(dateDebut)
  };
}

export function normalizeActivity(activity = {}, options = {}) {
  const fallbackTimestamp = options.now || new Date().toISOString();
  const dateDebut = activity.dateDebut ?? activity.startDate ?? '';
  const createdAt = toIsoStringOrFallback(activity.createdAt, fallbackTimestamp);
  const updatedAt = toIsoStringOrFallback(activity.updatedAt, createdAt);

  return {
    id: activity.id || `activity-${Date.now()}`,
    direction: activity.direction ?? '',
    activite: activity.activite ?? activity.activity ?? '',
    tache: activity.tache ?? activity.task ?? '',
    responsable: activity.responsable ?? activity.owner ?? '',
    dateDebut,
    dateFin: activity.dateFin ?? activity.endDate ?? '',
    niveauExecution: normalizeLabel(activity.niveauExecution ?? activity.status ?? '', STATUS_LABEL_MAP),
    financement: normalizeLabel(activity.financement ?? activity.funding ?? '', FUNDING_LABEL_MAP),
    lieu: activity.lieu ?? activity.location ?? '',
    semaine: activity.semaine || buildPeriodFields(dateDebut).semaine,
    mois: normalizeLabel(activity.mois || buildPeriodFields(dateDebut).mois, MONTH_LABEL_MAP),
    trimestre: activity.trimestre || buildPeriodFields(dateDebut).trimestre,
    semestre: activity.semestre || buildPeriodFields(dateDebut).semestre,
    annee: activity.annee || buildPeriodFields(dateDebut).annee,
    createdAt,
    updatedAt,
    syncedAt: activity.syncedAt ? toIsoStringOrFallback(activity.syncedAt, null) : null,
    syncStatus: activity.syncStatus ?? 'local',
    isDeleted: normalizeBoolean(activity.isDeleted)
  };
}

export function createActivityPayload(activity = {}, options = {}) {
  const now = options.now || new Date().toISOString();

  return normalizeActivity(
    {
      ...activity,
      id: activity.id || `activity-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
      syncedAt: null,
      syncStatus: 'modified',
      isDeleted: false
    },
    { now }
  );
}

export function updateActivityPayload(currentActivity, updates = {}, options = {}) {
  const now = options.now || new Date().toISOString();
  const merged = normalizeActivity(
    {
      ...currentActivity,
      ...updates,
      updatedAt: now,
      syncStatus: 'modified'
    },
    { now }
  );

  return {
    ...merged,
    createdAt: currentActivity.createdAt || merged.createdAt
  };
}

export function markActivityAsDeleted(activity, options = {}) {
  const now = options.now || new Date().toISOString();
  return {
    ...updateActivityPayload(activity, {}, { now }),
    isDeleted: true,
    updatedAt: now,
    syncStatus: 'modified'
  };
}
