import {
  GOOGLE_SHEETS_API_KEY,
  GOOGLE_SHEETS_ENABLED,
  GOOGLE_SHEETS_WEB_APP_URL
} from './googleSheetsConfig.js';

const FETCH_TIMEOUT_MS = 45000;
const SYNC_BATCH_SIZE = 50;

function buildResult(success, message, data = null) {
  return { success, message, data };
}

function toTimestamp(value) {
  if (!value) {
    return 0;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function validateConfiguration() {
  if (!GOOGLE_SHEETS_ENABLED) {
    return buildResult(false, 'Connexion Google Sheets desactivee.');
  }

  if (!GOOGLE_SHEETS_WEB_APP_URL) {
    return buildResult(false, 'URL Google Sheets non configuree.');
  }

  if (!GOOGLE_SHEETS_API_KEY) {
    return buildResult(false, 'Cle API Google Sheets manquante.');
  }

  return buildResult(true, 'Configuration Google Sheets validee.');
}

function validateAppScriptResponse(payload) {
  if (!payload || typeof payload !== 'object' || !('success' in payload)) {
    throw new Error('Reponse Apps Script invalide.');
  }

  return payload;
}

function createAbortController() {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  return { controller, timeoutId };
}

async function safeJson(response) {
  try {
    return await response.json();
  } catch {
    throw new Error('Reponse Apps Script invalide.');
  }
}

async function performFetch(url, options) {
  const { controller, timeoutId } = createAbortController();

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    return response;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Delai depasse pendant la communication avec Google Sheets (45 secondes).');
    }

    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function requestGoogleSheets(action, method = 'GET', payload = null) {
  const configuration = validateConfiguration();
  if (!configuration.success) {
    return configuration;
  }

  try {
    if (method === 'GET') {
      const url = new URL(GOOGLE_SHEETS_WEB_APP_URL);
      url.searchParams.set('action', action);
      url.searchParams.set('apiKey', GOOGLE_SHEETS_API_KEY);

      const response = await performFetch(url.toString(), {
        method: 'GET',
        mode: 'cors',
        redirect: 'follow'
      });

      if (!response.ok) {
        return buildResult(false, `Erreur reseau Google Sheets (${response.status}).`);
      }

      const json = validateAppScriptResponse(await safeJson(response));
      return buildResult(Boolean(json.success), json.message || 'Requete Google Sheets terminee.', json.data ?? null);
    }

    return safePostToAppsScript(action, payload);
  } catch (error) {
    return buildResult(
      false,
      error instanceof Error
        ? error.message
        : "Erreur reseau pendant la synchronisation. Verifiez la Web App Apps Script, l'URL /exec et l'acces Tout le monde."
    );
  }
}

export async function safePostToAppsScript(action, payload = {}) {
  const configuration = validateConfiguration();
  if (!configuration.success) {
    return configuration;
  }

  try {
    const url = new URL(GOOGLE_SHEETS_WEB_APP_URL);
    url.searchParams.set('action', action);
    url.searchParams.set('apiKey', GOOGLE_SHEETS_API_KEY);

    const response = await performFetch(url.toString(), {
      method: 'POST',
      body: JSON.stringify({
        action,
        apiKey: GOOGLE_SHEETS_API_KEY,
        payload
      }),
      mode: 'cors',
      redirect: 'follow'
    });

    if (!response.ok) {
      return buildResult(
        false,
        `Erreur reseau Google Sheets (${response.status}). Verifiez que la Web App Apps Script est bien deployee avec l'acces "Tout le monde".`
      );
    }

    const json = validateAppScriptResponse(await safeJson(response));
    if (!json.success) {
      return buildResult(false, json.message || 'Apps Script a retourne une erreur.', json.data ?? null);
    }

    return buildResult(true, json.message || 'Requete Google Sheets terminee.', json.data ?? null);
  } catch (error) {
    return buildResult(
      false,
      error instanceof Error
        ? error.message
        : "Erreur reseau pendant la synchronisation. Verifiez que la Web App Apps Script est bien deployee avec l'acces \"Tout le monde\", que l'URL /exec est correcte et que l'API Key est valide."
    );
  }
}

export function getGoogleSheetsConfig() {
  const validation = validateConfiguration();
  return {
    webAppUrl: GOOGLE_SHEETS_WEB_APP_URL,
    apiKey: GOOGLE_SHEETS_API_KEY,
    enabled: GOOGLE_SHEETS_ENABLED,
    configured: validation.success,
    message: validation.message,
    timeoutMs: FETCH_TIMEOUT_MS,
    batchSize: SYNC_BATCH_SIZE
  };
}

export function isGoogleSheetsConfigured() {
  return validateConfiguration().success;
}

export async function testGoogleSheetsConnection() {
  return requestGoogleSheets('test', 'GET');
}

export async function fetchRemoteActivities() {
  return requestGoogleSheets('getActivities', 'GET');
}

export async function pushActivityToGoogleSheets(activity) {
  return requestGoogleSheets('upsertActivity', 'POST', { activity });
}

export async function syncAllActivitiesToGoogleSheets(activities) {
  return requestGoogleSheets('syncActivities', 'POST', { activities });
}

export function getPendingActivities(activities = []) {
  return activities.filter((activity) => {
    if (!activity) {
      return false;
    }

    if (activity.syncStatus !== 'synced') {
      return true;
    }

    if (!activity.syncedAt) {
      return true;
    }

    return toTimestamp(activity.updatedAt) > toTimestamp(activity.syncedAt);
  });
}

function chunkArray(items, size) {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

export async function syncPendingActivitiesToGoogleSheets(activities = [], options = {}) {
  const pendingActivities = getPendingActivities(activities);
  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : null;

  if (!pendingActivities.length) {
    return buildResult(true, 'Aucune modification a synchroniser.', {
      pendingCount: 0,
      syncedIds: [],
      createdCount: 0,
      updatedCount: 0,
      ignoredCount: 0,
      errorCount: 0,
      totalSent: 0,
      totalBatches: 0
    });
  }

  const batches = chunkArray(pendingActivities, SYNC_BATCH_SIZE);
  const syncedIds = [];
  let createdCount = 0;
  let updatedCount = 0;
  let ignoredCount = 0;
  let errorCount = 0;

  for (let batchIndex = 0; batchIndex < batches.length; batchIndex += 1) {
    const batch = batches[batchIndex];
    if (onProgress) {
      onProgress({
        currentBatch: batchIndex + 1,
        totalBatches: batches.length,
        batchSize: batch.length
      });
    }

    const result = await syncAllActivitiesToGoogleSheets(batch);
    if (!result.success) {
      return buildResult(false, result.message, {
        pendingCount: pendingActivities.length,
        syncedIds,
        createdCount,
        updatedCount,
        ignoredCount,
        errorCount: errorCount + batch.length,
        totalSent: syncedIds.length,
        totalBatches: batches.length,
        failedBatch: batchIndex + 1
      });
    }

    const remoteData = result.data || {};
    const batchCreated = Number(remoteData.createdCount || 0);
    const batchUpdated = Number(remoteData.updatedCount || 0);
    const batchIgnored = Number(remoteData.ignoredCount || 0);
    const batchErrors = Number(remoteData.errorCount || 0);

    createdCount += batchCreated;
    updatedCount += batchUpdated;
    ignoredCount += batchIgnored;
    errorCount += batchErrors;
    syncedIds.push(...batch.map((activity) => activity.id));
  }

  return buildResult(true, `${syncedIds.length} activites synchronisees avec succes.`, {
    pendingCount: pendingActivities.length,
    syncedIds,
    createdCount,
    updatedCount,
    ignoredCount,
    errorCount,
    totalSent: syncedIds.length,
    totalBatches: batches.length
  });
}
