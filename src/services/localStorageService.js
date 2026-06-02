const STORAGE_KEY = 'outil-planification-atda-zc.activities';

export function loadActivities(fallback = []) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw);

    if (Array.isArray(parsed) && parsed.length === 0 && fallback.length > 0) {
      return fallback;
    }

    return parsed;
  } catch (error) {
    console.warn('Lecture locale impossible', error);
    return fallback;
  }
}

export function hasStoredActivities() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return false;
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0;
  } catch {
    return false;
  }
}

export function saveActivities(activities) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
  } catch (error) {
    console.warn('Sauvegarde locale impossible', error);
  }
}

export function resetActivities() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
}

export function exportLocalBackup() {
  if (typeof window === 'undefined') {
    return '';
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw || '[]';
}

export function importLocalBackup(jsonData) {
  const parsed = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
  if (!Array.isArray(parsed)) {
    throw new Error('Le fichier de sauvegarde doit contenir un tableau JSON.');
  }

  saveActivities(parsed);
  return parsed;
}

export const loadLocalActivities = loadActivities;
export const saveLocalActivities = saveActivities;
