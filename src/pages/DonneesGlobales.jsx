import { useEffect, useMemo, useRef, useState } from 'react';
import ActivityModal from '../components/ActivityModal.jsx';
import ActivityTable from '../components/ActivityTable.jsx';
import SummaryPanel from '../components/SummaryPanel.jsx';
import { directionsOptions, niveauxExecution, sourcesFinancement } from '../data/options.js';
import { useActivities } from '../hooks/useActivities.js';
import { fetchRemoteActivities } from '../services/googleSheetsService.js';
import { exportActivitiesToExcel } from '../utils/exportUtils.js';
import { filterActivities } from '../utils/filtersUtils.js';
import { getActivitiesKpis } from '../utils/statsUtils.js';

const EMPTY_ACTIVITY = {
  direction: '',
  activite: '',
  tache: '',
  responsable: '',
  dateDebut: '',
  dateFin: '',
  niveauExecution: '',
  financement: '',
  lieu: ''
};

const EMPTY_FILTERS = {
  direction: '',
  status: '',
  funding: '',
  search: '',
  startDateFrom: '',
  startDateTo: '',
  endDateFrom: '',
  endDateTo: ''
};

const EMPTY_PERIOD_FILTERS = {
  week: '',
  month: '',
  quarter: '',
  semester: '',
  year: ''
};

export default function DonneesGlobales({ initialDirectionFilter = '', autoSync }) {
  const {
    activities,
    addActivity,
    updateActivity,
    deleteActivity,
    resetToInitialActivities,
    restoreDemoActivities,
    exportBackup,
    importBackup,
    replaceActivities
  } = useActivities();
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, direction: initialDirectionFilter });
  const [periodFilters, setPeriodFilters] = useState(EMPTY_PERIOD_FILTERS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [modalValues, setModalValues] = useState(EMPTY_ACTIVITY);
  const [editingId, setEditingId] = useState(null);
  const [sheetMessage, setSheetMessage] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoadingSheets, setIsLoadingSheets] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setFilters((current) => ({ ...current, direction: initialDirectionFilter }));
  }, [initialDirectionFilter]);

  const periodOptions = useMemo(() => ({
    week: [...new Set(activities.map((activity) => activity.semaine).filter(Boolean))],
    month: [...new Set(activities.map((activity) => activity.mois).filter(Boolean))],
    quarter: [...new Set(activities.map((activity) => activity.trimestre).filter(Boolean))],
    semester: [...new Set(activities.map((activity) => activity.semestre).filter(Boolean))],
    year: [...new Set(activities.map((activity) => activity.annee).filter(Boolean))]
  }), [activities]);

  const activitiesByPeriod = useMemo(
    () => activities.filter((activity) => (
      (!periodFilters.week || activity.semaine === periodFilters.week)
      && (!periodFilters.month || activity.mois === periodFilters.month)
      && (!periodFilters.quarter || activity.trimestre === periodFilters.quarter)
      && (!periodFilters.semester || activity.semestre === periodFilters.semester)
      && (!periodFilters.year || activity.annee === periodFilters.year)
    )),
    [activities, periodFilters]
  );

  const filteredActivities = useMemo(
    () => filterActivities(activitiesByPeriod, filters),
    [activitiesByPeriod, filters]
  );

  const kpis = useMemo(() => getActivitiesKpis(filteredActivities), [filteredActivities]);

  function updateFilterValue(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function updatePeriodFilter(key, value) {
    setPeriodFilters((current) => ({ ...current, [key]: value }));
  }

  function updateModalValue(key, value) {
    setModalValues((current) => ({ ...current, [key]: value }));
  }

  function resetAllFilters() {
    setFilters({ ...EMPTY_FILTERS, direction: initialDirectionFilter });
    setPeriodFilters(EMPTY_PERIOD_FILTERS);
  }

  function closeModal() {
    setIsModalOpen(false);
    setModalMode('create');
    setModalValues(EMPTY_ACTIVITY);
    setEditingId(null);
  }

  function openCreateModal() {
    setModalMode('create');
    setModalValues({ ...EMPTY_ACTIVITY, direction: filters.direction || '' });
    setEditingId(null);
    setIsModalOpen(true);
  }

  function openEditModal(activity) {
    setModalMode('edit');
    setEditingId(activity.id);
    setModalValues({
      direction: activity.direction,
      activite: activity.activite,
      tache: activity.tache,
      responsable: activity.responsable,
      dateDebut: activity.dateDebut,
      dateFin: activity.dateFin,
      niveauExecution: activity.niveauExecution,
      financement: activity.financement,
      lieu: activity.lieu
    });
    setIsModalOpen(true);
  }

  function handleModalSubmit(event) {
    event.preventDefault();

    if (modalMode === 'edit' && editingId) {
      updateActivity(editingId, modalValues);
    } else {
      addActivity(modalValues);
    }

    closeModal();
  }

  function handleDeleteActivity(activity) {
    const confirmed = window.confirm(`Supprimer logiquement l'activite "${activity.activite}" ?`);
    if (!confirmed) {
      return;
    }

    deleteActivity(activity.id);
  }

  function handleExportBackup() {
    const backupContent = exportBackup();
    const blob = new Blob([backupContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'outil-planification-atda-zc-backup.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportBackup(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const content = await file.text();
    importBackup(content);
    event.target.value = '';
  }

  async function handleSyncToGoogleSheets() {
    if (!autoSync?.pendingCount) {
      setSheetMessage({ type: 'info', text: 'Aucune modification a synchroniser.' });
      return;
    }

    setIsSyncing(true);
    setSheetMessage({ type: 'info', text: 'Synchronisation Google Sheets en cours...' });

    const result = await autoSync.syncNow({ reason: 'manual' });

    if (result.success) {
      const summary = result.data || {};
      setSheetMessage({
        type: 'success',
        text: `${summary.totalSent || 0} activites envoyees · ${summary.updatedCount || 0} mises a jour · ${summary.ignoredCount || 0} ignorees · ${summary.errorCount || 0} erreurs`
      });
    } else {
      setSheetMessage({
        type: 'error',
        text: result.message || "Erreur reseau pendant la synchronisation. Verifiez la Web App Apps Script, l'URL /exec et l'acces Tout le monde."
      });
    }

    setIsSyncing(false);
  }

  async function handleLoadFromGoogleSheets() {
    const confirmed = window.confirm("Charger les donnees depuis Google Sheets et remplacer les donnees locales actuelles ?");
    if (!confirmed) {
      return;
    }

    setIsLoadingSheets(true);
    setSheetMessage({ type: 'info', text: 'Chargement des donnees Google Sheets...' });

    const result = await fetchRemoteActivities();

    if (result.success && Array.isArray(result.data)) {
      replaceActivities(result.data);
      setSheetMessage({ type: 'success', text: 'Donnees Google Sheets chargees.' });
    } else {
      setSheetMessage({
        type: 'error',
        text: result.message || "Erreur de chargement Google Sheets. Verifiez la Web App Apps Script, l'URL /exec et l'acces Tout le monde."
      });
    }

    setIsLoadingSheets(false);
  }

  const summaryItems = [
    { label: 'Total activites', value: kpis.totalActivities, accent: 'emerald' },
    { label: 'Executees', value: kpis.executedActivities, accent: 'blue' },
    { label: 'Planifiees', value: kpis.plannedActivities, accent: 'amber' },
    { label: 'NP executees', value: kpis.nonPlannedExecutedActivities, accent: 'violet' },
    { label: 'Non executees', value: kpis.nonExecutedActivities, accent: 'rose' },
    { label: "Taux d'execution", value: `${kpis.executionRate}%`, accent: 'emerald' }
  ];

  return (
    <div className="page-content page-content--global">
      <section className="dt-page-header-card dt-page-header-card--global">
        <div className="dt-page-header-card__identity">
          <div className="dt-page-header-card__avatar dt-page-header-card__avatar--global">ATDA</div>
          <div className="dt-page-header-card__copy">
            <span className="eyebrow">Base centrale</span>
            <h2>Donnees globales des activites</h2>
            <p>Console globale premium pour la saisie, le filtrage, l'export et le suivi operationnel des activites.</p>
          </div>
        </div>
      </section>

      <section className="global-action-bar">
        <button type="button" className="primary-action" onClick={openCreateModal}>
          Ajouter une activite
        </button>
        <button type="button" className="ghost-action" onClick={() => exportActivitiesToExcel(filteredActivities, 'Donnees_Globales_ATDA_ZC.xlsx')}>
          Export Excel
        </button>
        <button type="button" className="ghost-action" onClick={handleSyncToGoogleSheets} disabled={isSyncing}>
          {isSyncing ? 'Synchronisation...' : 'Synchroniser vers Google Sheets'}
        </button>
        <button type="button" className="ghost-action" onClick={handleLoadFromGoogleSheets} disabled={isLoadingSheets}>
          {isLoadingSheets ? 'Chargement...' : 'Charger depuis Google Sheets'}
        </button>
        <button type="button" className="ghost-action" onClick={handleExportBackup}>
          Exporter sauvegarde JSON
        </button>
        <button type="button" className="ghost-action" onClick={() => fileInputRef.current?.click()}>
          Importer sauvegarde JSON
        </button>
        <button type="button" className="ghost-action" onClick={restoreDemoActivities}>
          Restaurer les donnees de demonstration
        </button>
        <button type="button" className="ghost-action ghost-action--danger" onClick={resetToInitialActivities}>
          Reinitialiser donnees locales
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden-file-input"
          onChange={handleImportBackup}
        />
      </section>

      {sheetMessage ? (
        <div className={`notice-banner notice-banner--${sheetMessage.type}`}>
          {sheetMessage.text}
        </div>
      ) : null}

      <div className={`notice-banner notice-banner--${autoSync?.isOnline === false ? 'error' : 'info'}`}>
        Synchronisation automatique active
        {autoSync ? ` · ${autoSync.progressLabel || autoSync.statusLabel} · ${autoSync.pendingCount} activite(s) en attente` : ''}
      </div>

      <SummaryPanel items={summaryItems} className="global-summary-panel" />

      <section className="direction-filter-panel global-filter-panel">
        <div className="section-heading section-heading--compact">
          <div>
            <span className="eyebrow">Filtres premium</span>
            <h3>Panneau de filtres et de recherche</h3>
          </div>
          <button type="button" className="ghost-action" onClick={resetAllFilters}>
            Reinitialiser les filtres
          </button>
        </div>

        <div className="filter-grid direction-filter-panel__grid global-filter-panel__grid">
          <label className="field">
            <span>Semaine</span>
            <select value={periodFilters.week} onChange={(event) => updatePeriodFilter('week', event.target.value)}>
              <option value="">Toutes</option>
              {periodOptions.week.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Mois</span>
            <select value={periodFilters.month} onChange={(event) => updatePeriodFilter('month', event.target.value)}>
              <option value="">Tous</option>
              {periodOptions.month.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Trimestre</span>
            <select value={periodFilters.quarter} onChange={(event) => updatePeriodFilter('quarter', event.target.value)}>
              <option value="">Tous</option>
              {periodOptions.quarter.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Semestre</span>
            <select value={periodFilters.semester} onChange={(event) => updatePeriodFilter('semester', event.target.value)}>
              <option value="">Tous</option>
              {periodOptions.semester.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Annee</span>
            <select value={periodFilters.year} onChange={(event) => updatePeriodFilter('year', event.target.value)}>
              <option value="">Toutes</option>
              {periodOptions.year.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Direction</span>
            <select value={filters.direction} onChange={(event) => updateFilterValue('direction', event.target.value)}>
              <option value="">Toutes</option>
              {directionsOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Niveau d'execution</span>
            <select value={filters.status} onChange={(event) => updateFilterValue('status', event.target.value)}>
              <option value="">Tous</option>
              {niveauxExecution.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Financement</span>
            <select value={filters.funding} onChange={(event) => updateFilterValue('funding', event.target.value)}>
              <option value="">Tous</option>
              {sourcesFinancement.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field field--wide global-search-field">
            <span>Recherche</span>
            <input
              type="search"
              value={filters.search}
              onChange={(event) => updateFilterValue('search', event.target.value)}
              placeholder="Rechercher activite, tache, responsable, lieu..."
            />
          </label>
        </div>
      </section>

      <ActivityTable
        title="Tableau global des activites"
        emptyMessage="Aucune activite enregistree pour le moment."
        activities={filteredActivities}
        onEdit={openEditModal}
        onDelete={handleDeleteActivity}
      />

      <ActivityModal
        isOpen={isModalOpen}
        mode={modalMode}
        values={modalValues}
        onChange={updateModalValue}
        onSubmit={handleModalSubmit}
        onClose={closeModal}
        directionOptions={directionsOptions}
        statusOptions={niveauxExecution}
        fundingOptions={sourcesFinancement}
      />
    </div>
  );
}
