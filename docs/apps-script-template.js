const API_KEY = "ATDA_ZC_2026_SECRET";
const SHEET_ID = "1z_w_yZw2ldsEXQIq6dJ4oqcm3Ehxom2PVkxV9xOfMn4";

const SHEET_ACTIVITES = "Activites";
const SHEET_DIRECTIONS = "Directions";
const SHEET_REFERENTIELS = "Referentiels";
const SHEET_SYNC_LOGS = "SyncLogs";

function doGet(e) {
  const action = getQueryParam(e, "action");

  try {
    validateApiKey(e, null);

    switch (action) {
      case "getActivities": {
        const data = getActivities();
        logSync("getActivities", "success", "Activites recuperees avec succes.", data.length);
        return jsonResponse(true, "Activites recuperees avec succes.", data);
      }
      case "getDirections": {
        const data = getDirections();
        logSync("getDirections", "success", "Directions recuperees avec succes.", data.length);
        return jsonResponse(true, "Directions recuperees avec succes.", data);
      }
      case "getReferentiels": {
        const data = getReferentiels();
        logSync("getReferentiels", "success", "Referentiels recuperes avec succes.", data.length);
        return jsonResponse(true, "Referentiels recuperes avec succes.", data);
      }
      case "test": {
        const data = {
          sheetId: SHEET_ID,
          sheets: [SHEET_ACTIVITES, SHEET_DIRECTIONS, SHEET_REFERENTIELS, SHEET_SYNC_LOGS]
        };
        logSync("test", "success", "Connexion Apps Script operationnelle.", data.sheets.length);
        return jsonResponse(true, "Connexion Apps Script operationnelle.", data);
      }
      default:
        return jsonResponse(false, "Action GET inconnue.", null);
    }
  } catch (error) {
    logSync(action || "doGet", "error", error.message, 0);
    return jsonResponse(false, error.message, null);
  }
}

function doPost(e) {
  let body = {};
  let action = "";

  try {
    body = parseRequestBody(e);
    action = getQueryParam(e, "action") || body.action || "";
    validateApiKey(e, body);

    switch (action) {
      case "upsertActivity": {
        const result = upsertActivity(extractActivityPayload(body));
        logSync("upsertActivity", "success", result.message, 1);
        return jsonResponse(true, result.message, result);
      }
      case "syncActivities": {
        const result = syncActivities(extractActivitiesPayload(body));
        logSync("syncActivities", "success", result.message, result.totalSent);
        return jsonResponse(true, result.message, result);
      }
      case "logicalDelete": {
        const result = logicalDelete(extractActivityPayload(body));
        logSync("logicalDelete", "success", "Suppression logique effectuee.", 1);
        return jsonResponse(true, "Suppression logique effectuee.", result);
      }
      default:
        return jsonResponse(false, "Action POST inconnue.", null);
    }
  } catch (error) {
    logSync(action || "doPost", "error", error.message, 0);
    return jsonResponse(false, error.message, null);
  }
}

function getActivities() {
  return getSheetData(SHEET_ACTIVITES);
}

function getDirections() {
  return getSheetData(SHEET_DIRECTIONS);
}

function getReferentiels() {
  return getSheetData(SHEET_REFERENTIELS);
}

function upsertActivity(activity) {
  if (!activity || !activity.id) {
    throw new Error("Activite invalide.");
  }

  const sheet = getSheetByName(SHEET_ACTIVITES);
  const headers = getHeaders(sheet);
  const rowIndex = findRowById(sheet, activity.id, headers);
  const payload = Object.assign({}, activity, {
    updatedAt: new Date().toISOString(),
    syncStatus: "synced",
    syncedAt: new Date().toISOString()
  });

  if (rowIndex > 0) {
    writeRow(sheet, rowIndex, headers, payload);
    return {
      activity: payload,
      created: false,
      updated: true,
      message: "Activite mise a jour."
    };
  }

  appendRow(sheet, headers, payload);
  return {
    activity: payload,
    created: true,
    updated: false,
    message: "Activite ajoutee."
  };
}

function syncActivities(activities) {
  const items = activities || [];
  const summary = {
    totalSent: items.length,
    createdCount: 0,
    updatedCount: 0,
    ignoredCount: 0,
    errorCount: 0,
    syncedIds: []
  };

  items.forEach(function(activity) {
    try {
      if (!activity || !activity.id) {
        summary.ignoredCount += 1;
        return;
      }

      const result = upsertActivity(activity);
      if (result.created) {
        summary.createdCount += 1;
      } else if (result.updated) {
        summary.updatedCount += 1;
      } else {
        summary.ignoredCount += 1;
      }

      summary.syncedIds.push(activity.id);
    } catch (_error) {
      summary.errorCount += 1;
    }
  });

  return Object.assign(summary, {
    message: summary.errorCount
      ? "Synchronisation terminee avec erreurs."
      : "Synchronisation des activites terminee."
  });
}

function logicalDelete(activity) {
  if (!activity || !activity.id) {
    throw new Error("Activite invalide pour suppression logique.");
  }

  const sheet = getSheetByName(SHEET_ACTIVITES);
  const headers = getHeaders(sheet);
  const rowIndex = findRowById(sheet, activity.id, headers);

  if (rowIndex < 0) {
    throw new Error("Activite introuvable.");
  }

  const currentRow = getRowObject(sheet, rowIndex, headers);
  const payload = Object.assign({}, currentRow, activity, {
    isDeleted: true,
    updatedAt: new Date().toISOString(),
    syncedAt: new Date().toISOString(),
    syncStatus: "synced"
  });

  writeRow(sheet, rowIndex, headers, payload);
  logSync("logicalDelete", "success", "Suppression logique effectuee.", 1);
  return payload;
}

function extractActivityPayload(body) {
  if (!body) {
    return null;
  }

  if (body.payload && body.payload.activity) {
    return body.payload.activity;
  }

  if (body.activity) {
    return body.activity;
  }

  if (body.payload && !Array.isArray(body.payload)) {
    return body.payload;
  }

  return null;
}

function extractActivitiesPayload(body) {
  if (Array.isArray(body)) {
    return body;
  }

  if (!body) {
    return [];
  }

  if (body.payload && Array.isArray(body.payload.activities)) {
    return body.payload.activities;
  }

  if (Array.isArray(body.activities)) {
    return body.activities;
  }

  if (Array.isArray(body.payload)) {
    return body.payload;
  }

  return [];
}

function getWorkbook() {
  if (!SHEET_ID || SHEET_ID === "A_CONFIGURER") {
    throw new Error("SHEET_ID non configure.");
  }

  return SpreadsheetApp.openById(SHEET_ID);
}

function getSheetByName(sheetName) {
  const sheet = getWorkbook().getSheetByName(sheetName);
  if (!sheet) {
    throw new Error("Feuille introuvable : " + sheetName);
  }
  return sheet;
}

function getSheetData(sheetName) {
  const sheet = getSheetByName(sheetName);
  const values = sheet.getDataRange().getValues();

  if (values.length < 2) {
    return [];
  }

  const headers = values[0];
  return values.slice(1).map(function(row) {
    const item = {};
    headers.forEach(function(header, index) {
      item[header] = row[index];
    });
    return item;
  });
}

function getHeaders(sheet) {
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
}

function getRowObject(sheet, rowIndex, headers) {
  const row = sheet.getRange(rowIndex, 1, 1, headers.length).getValues()[0];
  const item = {};
  headers.forEach(function(header, index) {
    item[header] = row[index];
  });
  return item;
}

function findRowById(sheet, id, headers) {
  const idColumnIndex = headers.indexOf("id");
  if (idColumnIndex < 0) {
    throw new Error("Colonne id introuvable.");
  }

  const rowCount = Math.max(sheet.getLastRow() - 1, 0);
  if (!rowCount) {
    return -1;
  }

  const values = sheet.getRange(2, idColumnIndex + 1, rowCount, 1).getValues();
  for (var index = 0; index < values.length; index += 1) {
    if (String(values[index][0]) === String(id)) {
      return index + 2;
    }
  }

  return -1;
}

function appendRow(sheet, headers, payload) {
  const row = headers.map(function(header) {
    return payload[header] !== undefined ? payload[header] : "";
  });
  sheet.appendRow(row);
}

function writeRow(sheet, rowIndex, headers, payload) {
  const row = headers.map(function(header) {
    return payload[header] !== undefined ? payload[header] : "";
  });
  sheet.getRange(rowIndex, 1, 1, headers.length).setValues([row]);
}

function logSync(action, statut, message, nombreLignes) {
  const sheet = getSheetByName(SHEET_SYNC_LOGS);
  sheet.appendRow([
    Utilities.getUuid(),
    action,
    new Date().toISOString(),
    statut,
    message,
    nombreLignes
  ]);
}

function validateApiKey(e, body) {
  if (API_KEY === "A_CONFIGURER") {
    return true;
  }

  const queryKey = getQueryParam(e, "apiKey");
  const bodyKey = body && body.apiKey;
  const providedKey = queryKey || bodyKey || "";

  if (providedKey !== API_KEY) {
    throw new Error("Cle API invalide.");
  }

  return true;
}

function parseRequestBody(e) {
  const content = (e && e.postData && e.postData.contents) || "{}";
  try {
    return JSON.parse(content);
  } catch (error) {
    const parsed = {};
    content.split("&").forEach(function(part) {
      if (!part) {
        return;
      }

      const pieces = part.split("=");
      const key = decodeURIComponent(pieces[0] || "");
      const value = decodeURIComponent((pieces[1] || "").replace(/\+/g, " "));
      parsed[key] = value;
    });

    if (parsed.payload) {
      try {
        parsed.payload = JSON.parse(parsed.payload);
      } catch (_payloadError) {
        // garde la valeur brute si besoin
      }
    }

    return parsed;
  }
}

function getQueryParam(e, key) {
  return (e && e.parameter && e.parameter[key]) || "";
}

function jsonResponse(success, message, data) {
  return ContentService
    .createTextOutput(JSON.stringify({
      success: success,
      message: message,
      data: data
    }))
    .setMimeType(ContentService.MimeType.JSON);
}
