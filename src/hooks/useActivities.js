import { createContext, createElement, useContext, useEffect, useMemo, useState } from 'react';
import { initialActivities } from '../data/initialData.js';
import { fetchLegacyActivities } from '../services/legacyHtmlImportService.js';
import {
  exportLocalBackup,
  hasStoredActivities,
  importLocalBackup,
  loadActivities,
  resetActivities,
  saveActivities
} from '../services/localStorageService.js';
import {
  createActivityPayload,
  markActivityAsDeleted,
  normalizeActivity,
  updateActivityPayload
} from '../utils/activityUtils.js';

const ActivitiesContext = createContext(null);

function normalizeActivities(activities = []) {
  return activities.map((activity) => normalizeActivity(activity));
}

function useActivitiesState() {
  const [allActivities, setAllActivities] = useState(() => normalizeActivities(loadActivities(initialActivities)));

  useEffect(() => {
    saveActivities(allActivities);
  }, [allActivities]);

  useEffect(() => {
    let isMounted = true;

    async function hydrateLegacyData() {
      if (hasStoredActivities()) {
        return;
      }

      try {
        const legacyActivities = await fetchLegacyActivities();
        if (!isMounted || !legacyActivities.length) {
          return;
        }

        setAllActivities(legacyActivities);
      } catch (error) {
        console.warn('Hydratation legacy impossible', error);
      }
    }

    hydrateLegacyData();

    return () => {
      isMounted = false;
    };
  }, []);

  const activities = useMemo(
    () => allActivities.filter((activity) => !activity.isDeleted),
    [allActivities]
  );

  function addActivity(activity) {
    const newActivity = createActivityPayload(activity);
    setAllActivities((current) => [newActivity, ...current]);
  }

  function updateActivity(activityId, updates) {
    setAllActivities((current) =>
      current.map((activity) => (
        activity.id === activityId ? updateActivityPayload(activity, updates) : activity
      ))
    );
  }

  function deleteActivity(activityId) {
    setAllActivities((current) =>
      current.map((activity) => (
        activity.id === activityId ? markActivityAsDeleted(activity) : activity
      ))
    );
  }

  async function restoreDemoActivities() {
    resetActivities();

    try {
      const legacyActivities = await fetchLegacyActivities();
      const normalized = legacyActivities.length ? normalizeActivities(legacyActivities) : normalizeActivities(initialActivities);
      setAllActivities(normalized);
      saveActivities(normalized);
    } catch (error) {
      const normalized = normalizeActivities(initialActivities);
      setAllActivities(normalized);
      saveActivities(normalized);
    }
  }

  function resetToInitialActivities() {
    resetActivities();
    const normalized = normalizeActivities(initialActivities);
    setAllActivities(normalized);
  }

  function exportBackup() {
    return exportLocalBackup();
  }

  function importBackup(jsonData) {
    const imported = importLocalBackup(jsonData);
    const normalized = normalizeActivities(imported);
    setAllActivities(normalized);
    return normalized;
  }

  function replaceActivities(activitiesToLoad) {
    const normalized = normalizeActivities(activitiesToLoad);
    setAllActivities(normalized);
    saveActivities(normalized);
    return normalized;
  }

  function markActivitiesAsSynced(activityIds = []) {
    const now = new Date().toISOString();
    const syncedIds = new Set(activityIds);

    setAllActivities((current) => {
      const next = current.map((activity) => (
        syncedIds.has(activity.id)
          ? {
              ...activity,
              syncStatus: 'synced',
              syncedAt: now,
              updatedAt: activity.updatedAt || now
            }
          : activity
      ));

      saveActivities(next);
      return next;
    });
  }

  return {
    activities,
    allActivities,
    setActivities: setAllActivities,
    addActivity,
    updateActivity,
    deleteActivity,
    resetToInitialActivities,
    restoreDemoActivities,
    exportBackup,
    importBackup,
    replaceActivities,
    markActivitiesAsSynced
  };
}

export function ActivitiesProvider({ children }) {
  const value = useActivitiesState();
  return createElement(ActivitiesContext.Provider, { value }, children);
}

export function useActivities() {
  const context = useContext(ActivitiesContext);
  if (!context) {
    throw new Error('useActivities doit etre utilise dans ActivitiesProvider.');
  }
  return context;
}
