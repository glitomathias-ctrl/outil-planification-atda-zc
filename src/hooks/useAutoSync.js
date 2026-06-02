import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getGoogleSheetsConfig,
  getPendingActivities,
  isGoogleSheetsConfigured,
  syncPendingActivitiesToGoogleSheets
} from '../services/googleSheetsService.js';

const AUTO_SYNC_DELAY_MS = 3000;
const PERIODIC_SYNC_INTERVAL_MS = 180000;

export function useAutoSync({ allActivities, markActivitiesAsSynced }) {
  const [isOnline, setIsOnline] = useState(() => window.navigator.onLine);
  const [syncState, setSyncState] = useState('idle');
  const [lastMessage, setLastMessage] = useState('Synchronisation automatique activee.');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [lastSyncedCount, setLastSyncedCount] = useState(0);
  const [lastError, setLastError] = useState('');
  const [progressLabel, setProgressLabel] = useState('');
  const [lastSummary, setLastSummary] = useState(null);
  const delayTimerRef = useRef(null);
  const intervalRef = useRef(null);
  const isSyncingRef = useRef(false);
  const activitiesRef = useRef(allActivities);
  const pendingRef = useRef([]);
  const retryTimerRef = useRef(null);

  const configured = isGoogleSheetsConfigured();
  const pendingActivities = useMemo(() => getPendingActivities(allActivities), [allActivities]);
  const pendingCount = pendingActivities.length;

  useEffect(() => {
    activitiesRef.current = allActivities;
    pendingRef.current = pendingActivities;
    if (import.meta.env.DEV) {
      console.info('[auto-sync] pending activities', pendingActivities.length);
    }
  }, [allActivities, pendingActivities]);

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
      setLastMessage('Connexion retablie. Synchronisation relancee.');
    }

    function handleOffline() {
      setIsOnline(false);
      setSyncState('offline');
      setLastMessage('Synchronisation impossible : hors ligne.');
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  async function syncNow({ reason = 'manual' } = {}) {
    if (!configured) {
      setSyncState('error');
      setLastMessage('Synchronisation indisponible : Google Sheets non configure.');
      setLastError('Google Sheets non configure.');
      return { success: false, message: 'Google Sheets non configure.' };
    }

    if (!isOnline) {
      setSyncState('offline');
      setLastMessage('Synchronisation impossible : hors ligne.');
      setLastError('Hors ligne');
      return { success: false, message: 'Synchronisation impossible : hors ligne.' };
    }

    if (isSyncingRef.current) {
      return { success: false, message: 'Synchronisation deja en cours.' };
    }

    isSyncingRef.current = true;
    setLastError('');
    setSyncState('syncing');
    setLastMessage(reason === 'auto' ? 'Synchronisation automatique lancee.' : 'Synchronisation en cours...');
    setProgressLabel('');
    if (import.meta.env.DEV) {
      console.info('[auto-sync] start', { reason, pendingCount: pendingRef.current.length });
    }

    const result = await syncPendingActivitiesToGoogleSheets(activitiesRef.current, {
      onProgress: ({ currentBatch, totalBatches }) => {
        const label = `Synchronisation du lot ${currentBatch}/${totalBatches}...`;
        setProgressLabel(label);
        setLastMessage(label);
      }
    });

    if (result.success) {
      const syncedIds = result.data?.syncedIds || [];
      if (syncedIds.length) {
        markActivitiesAsSynced(syncedIds);
        const now = new Date().toISOString();
        setLastSyncedAt(now);
        setLastSyncedCount(result.data?.totalSent || syncedIds.length);
        setLastSummary(result.data || null);
        setSyncState('synced');
        setLastMessage(`${result.data?.totalSent || syncedIds.length} activites synchronisees avec succes.`);
        setProgressLabel('');
        if (import.meta.env.DEV) {
          console.info('[auto-sync] success', { syncedIds });
        }
      } else {
        setSyncState('synced');
        setLastMessage('Aucune modification a synchroniser.');
        setLastSyncedCount(0);
        setLastSummary(result.data || null);
        setProgressLabel('');
        if (import.meta.env.DEV) {
          console.info('[auto-sync] no pending changes');
        }
      }
    } else {
      setSyncState('error');
      setLastMessage(result.message || 'Erreur de synchronisation, nouvelle tentative plus tard.');
      setLastError(result.message || 'Erreur de synchronisation');
      setProgressLabel('');
      if (import.meta.env.DEV) {
        console.error('[auto-sync] error', result.message);
      }

      if (retryTimerRef.current) {
        window.clearTimeout(retryTimerRef.current);
      }
      retryTimerRef.current = window.setTimeout(() => {
        if (!isSyncingRef.current && isOnline && getPendingActivities(activitiesRef.current).length) {
          syncNow({ reason: 'retry' });
        }
      }, 30000);
    }

    isSyncingRef.current = false;
    return result;
  }

  useEffect(() => {
    if (delayTimerRef.current) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }

    if (!configured) {
      setSyncState('idle');
      setLastMessage(getGoogleSheetsConfig().message);
      setProgressLabel('');
      return undefined;
    }

    if (!isOnline) {
      setSyncState('offline');
      setLastMessage('Synchronisation impossible : hors ligne.');
      setProgressLabel('');
      return undefined;
    }

    if (!pendingCount) {
      if (lastSyncedAt) {
        setSyncState('synced');
      } else {
        setSyncState('idle');
      }
      return undefined;
    }

    setSyncState('pending');
    setLastMessage('Modifications en attente.');
    delayTimerRef.current = window.setTimeout(() => {
      syncNow({ reason: 'auto' });
    }, AUTO_SYNC_DELAY_MS);

    return () => {
      if (delayTimerRef.current) {
        window.clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
    };
  }, [allActivities, configured, isOnline, lastSyncedAt, pendingCount]);

  useEffect(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (!configured) {
      return undefined;
    }

    intervalRef.current = window.setInterval(() => {
      if (isOnline && pendingRef.current.length && !isSyncingRef.current) {
        syncNow({ reason: 'periodic' });
      }
    }, PERIODIC_SYNC_INTERVAL_MS);

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (retryTimerRef.current) {
        window.clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };
  }, [allActivities, configured, isOnline]);

  const statusLabel = useMemo(() => {
    switch (syncState) {
      case 'syncing':
        return 'Synchronisation en cours';
      case 'pending':
        return 'Modifications en attente';
      case 'synced':
        return 'Synchronise';
      case 'offline':
        return 'Hors ligne';
      case 'error':
        return 'Erreur de synchronisation';
      default:
        return 'Synchronisation automatique activee';
    }
  }, [syncState]);

  return {
    autoSyncEnabled: configured,
    configured,
    isOnline,
    syncState,
    statusLabel,
    lastMessage,
    lastSyncedAt,
    lastSyncedCount,
    lastError,
    progressLabel,
    lastSummary,
    pendingCount,
    syncNow,
    autoSyncDelayMs: AUTO_SYNC_DELAY_MS,
    periodicSyncIntervalMs: PERIODIC_SYNC_INTERVAL_MS
  };
}
