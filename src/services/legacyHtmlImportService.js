import { normalizeActivity } from '../utils/activityUtils.js';

function parseLegacyDate(value) {
  if (!value) {
    return '';
  }

  const parts = value.split('/');
  if (parts.length !== 3) {
    return value;
  }

  const [day, month, year] = parts;
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

function buildLegacyId(row, index) {
  return `legacy-${row.dt || 'DT'}-${parseLegacyDate(row.debut || '')}-${index}`;
}

function normalizeLegacyRow(row, index) {
  return normalizeActivity({
    id: buildLegacyId(row, index),
    direction: row.dt || '',
    activite: row.act || '',
    tache: row.tache || '',
    responsable: row.resp || '',
    dateDebut: parseLegacyDate(row.debut || ''),
    dateFin: parseLegacyDate(row.fin || ''),
    niveauExecution: row.statut || '',
    financement: row.fin_src || 'Neant',
    lieu: row.lieu || '',
    semaine: row.sem || '',
    mois: row.mois || '',
    trimestre: (row.trim || '').replace('_', ' - '),
    semestre: '',
    annee: '',
    createdAt: '2026-01-01T08:00:00.000Z',
    updatedAt: '2026-01-01T08:00:00.000Z',
    syncedAt: null,
    syncStatus: 'local',
    isDeleted: false
  });
}

export async function fetchLegacyActivities() {
  const response = await fetch('/legacy/index.html');
  if (!response.ok) {
    throw new Error('Impossible de charger les données legacy.');
  }

  const html = await response.text();
  const match = html.match(/const ROWS = (\{[\s\S]*?\});/);

  if (!match) {
    return [];
  }

  const rowsByDirection = Function(`"use strict"; return (${match[1]});`)();
  const rows = Object.values(rowsByDirection).flat();

  return rows.map((row, index) => normalizeLegacyRow(row, index));
}
