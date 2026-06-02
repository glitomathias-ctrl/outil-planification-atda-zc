# Script Google Apps Script

```javascript
const SHEET_NAME = 'Activites';
const ACTIVITY_COLUMNS = [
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

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'getActivities';

  switch (action) {
    case 'getActivities':
      return jsonResponse(getActivities());
    default:
      return jsonResponse({ error: 'Action GET non prise en charge.' });
  }
}

function doPost(e) {
  const body = e && e.postData && e.postData.contents
    ? JSON.parse(e.postData.contents)
    : {};

  const action = body.action;
  const payload = body.payload;

  switch (action) {
    case 'createActivity':
      return jsonResponse(createActivity(payload));
    case 'updateActivity':
      return jsonResponse(updateActivity(payload));
    case 'deleteActivity':
      return jsonResponse(softDeleteActivity(payload));
    case 'syncActivities':
      return jsonResponse(syncActivities(payload));
    default:
      return jsonResponse({ error: 'Action POST non prise en charge.' });
  }
}

function getSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    throw new Error('La feuille "Activites" est introuvable.');
  }

  return sheet;
}

function ensureHeaderRow(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(ACTIVITY_COLUMNS);
    return;
  }

  const headerRange = sheet.getRange(1, 1, 1, ACTIVITY_COLUMNS.length);
  const existingHeaders = headerRange.getValues()[0];
  const isHeaderMissing = ACTIVITY_COLUMNS.some(function(column, index) {
    return existingHeaders[index] !== column;
  });

  if (isHeaderMissing) {
    headerRange.setValues([ACTIVITY_COLUMNS]);
  }
}

function mapRowToActivity(row) {
  const activity = {};

  ACTIVITY_COLUMNS.forEach(function(column, index) {
    activity[column] = row[index];
  });

  if (String(activity.isDeleted).toLowerCase() === 'true') {
    activity.isDeleted = true;
  } else {
    activity.isDeleted = false;
  }

  return activity;
}

function mapActivityToRow(activity) {
  return ACTIVITY_COLUMNS.map(function(column) {
    if (column === 'isDeleted') {
      return Boolean(activity[column]);
    }

    return activity[column] == null ? '' : activity[column];
  });
}

function getActivities() {
  const sheet = getSheet();
  ensureHeaderRow(sheet);

  if (sheet.getLastRow() < 2) {
    return [];
  }

  const values = sheet.getRange(2, 1, sheet.getLastRow() - 1, ACTIVITY_COLUMNS.length).getValues();
  return values.map(mapRowToActivity);
}

function createActivity(data) {
  const sheet = getSheet();
  ensureHeaderRow(sheet);

  const row = mapActivityToRow(data);
  sheet.appendRow(row);

  return {
    success: true,
    activity: data
  };
}

function updateActivity(data) {
  const sheet = getSheet();
  ensureHeaderRow(sheet);

  const rowIndex = findRowById(data.id);
  if (!rowIndex) {
    return { success: false, error: 'Activite introuvable.' };
  }

  sheet.getRange(rowIndex, 1, 1, ACTIVITY_COLUMNS.length).setValues([mapActivityToRow(data)]);

  return {
    success: true,
    activity: data
  };
}

function softDeleteActivity(data) {
  const sheet = getSheet();
  ensureHeaderRow(sheet);

  const rowIndex = findRowById(data.id);
  if (!rowIndex) {
    return { success: false, error: 'Activite introuvable.' };
  }

  const activity = Object.assign({}, data, {
    isDeleted: true,
    syncStatus: data.syncStatus || 'modified'
  });

  sheet.getRange(rowIndex, 1, 1, ACTIVITY_COLUMNS.length).setValues([mapActivityToRow(activity)]);

  return {
    success: true,
    activity: activity
  };
}

function syncActivities(data) {
  const activities = Array.isArray(data) ? data : [];
  const results = [];

  activities.forEach(function(activity) {
    const rowIndex = findRowById(activity.id);

    if (!rowIndex) {
      results.push(createActivity(activity));
      return;
    }

    if (activity.isDeleted) {
      results.push(softDeleteActivity(activity));
      return;
    }

    results.push(updateActivity(activity));
  });

  return {
    success: true,
    results: results
  };
}

function findRowById(id) {
  const sheet = getSheet();
  ensureHeaderRow(sheet);

  if (sheet.getLastRow() < 2) {
    return null;
  }

  const idColumnValues = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();

  for (var index = 0; index < idColumnValues.length; index += 1) {
    if (String(idColumnValues[index][0]) === String(id)) {
      return index + 2;
    }
  }

  return null;
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
```
