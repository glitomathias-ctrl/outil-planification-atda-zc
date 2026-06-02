import { useEffect, useMemo, useState } from 'react';
import PeriodSelector from '../components/PeriodSelector.jsx';
import RecapTable from '../components/RecapTable.jsx';
import SummaryPanel from '../components/SummaryPanel.jsx';
import { directionsOptions, niveauxExecution, sourcesFinancement } from '../data/options.js';
import { useActivities } from '../hooks/useActivities.js';
import { exportRecapToExcel } from '../utils/exportUtils.js';
import { filterActivities, filterActivitiesByPeriod, getPeriodOptions } from '../utils/filtersUtils.js';
import { getActivitiesKpis, groupActivitiesByDirection } from '../utils/statsUtils.js';

const RECAP_FILTERS = {
  direction: '',
  status: '',
  funding: '',
  search: '',
  startDateFrom: '',
  startDateTo: '',
  endDateFrom: '',
  endDateTo: ''
};

export default function Recapitulatif({ initialDirectionFilter = '' }) {
  const { activities } = useActivities();
  const [periodType, setPeriodType] = useState('month');
  const [periodValue, setPeriodValue] = useState('all');
  const [filters, setFilters] = useState({ ...RECAP_FILTERS, direction: initialDirectionFilter });

  useEffect(() => {
    setFilters((current) => ({ ...current, direction: initialDirectionFilter }));
  }, [initialDirectionFilter]);

  const periodOptions = useMemo(() => getPeriodOptions(activities, periodType), [activities, periodType]);
  const activitiesByPeriod = useMemo(
    () => filterActivitiesByPeriod(activities, periodType, periodValue),
    [activities, periodType, periodValue]
  );
  const filteredActivities = useMemo(
    () => filterActivities(activitiesByPeriod, filters),
    [activitiesByPeriod, filters]
  );
  const kpis = useMemo(() => getActivitiesKpis(filteredActivities), [filteredActivities]);
  const directionSummary = useMemo(() => groupActivitiesByDirection(filteredActivities), [filteredActivities]);

  function updateFilterValue(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function resetFilters() {
    setFilters({ ...RECAP_FILTERS, direction: initialDirectionFilter });
  }

  function handleExportRecap() {
    exportRecapToExcel(directionSummary, filteredActivities);
  }

  const summaryItems = [
    { label: 'Total activites', value: kpis.totalActivities, accent: 'emerald' },
    { label: 'Executees', value: kpis.executedActivities, accent: 'blue' },
    { label: 'Planifiees', value: kpis.plannedActivities, accent: 'amber' },
    { label: 'NP executees', value: kpis.nonPlannedExecutedActivities, accent: 'violet' },
    { label: 'Non executees', value: kpis.nonExecutedActivities, accent: 'rose' },
    { label: "Taux d'execution", value: `${kpis.executionRate}%`, accent: 'emerald' }
  ];

  const directionColumns = [
    { key: 'label', label: 'Direction', className: 'cell-dt' },
    { key: 'totalActivities', label: 'Total' },
    { key: 'executedActivities', label: 'Executees' },
    { key: 'plannedActivities', label: 'Planifiees' },
    { key: 'nonPlannedExecutedActivities', label: 'NP executees' },
    { key: 'nonExecutedActivities', label: 'Non executees' },
    { key: 'executionRate', label: "Taux d'execution", render: (value) => `${value}%` }
  ];

  const activityColumns = [
    { key: 'index', label: '#', type: 'index', className: 'cell-dt' },
    { key: 'direction', label: 'Direction', className: 'cell-dt' },
    { key: 'activite', label: 'Activite', className: 'cell-act' },
    { key: 'tache', label: 'Tache', className: 'cell-tache' },
    { key: 'responsable', label: 'Responsable', className: 'cell-resp' },
    { key: 'dateDebut', label: 'Date debut', className: 'cell-date' },
    { key: 'dateFin', label: 'Date fin', className: 'cell-date' },
    { key: 'niveauExecution', label: "Niveau d'execution", type: 'status' },
    { key: 'financement', label: 'Source financement', className: 'cell-fin' },
    { key: 'lieu', label: 'Lieu', className: 'cell-lieu' }
  ];

  return (
    <div className="page-content page-content--recap">
      <section className="dt-page-header-card">
        <div className="dt-page-header-card__identity">
          <div className="dt-page-header-card__avatar">REC</div>
          <div className="dt-page-header-card__copy">
            <span className="eyebrow">Synthese</span>
            <h2>Recapitulatif des activites</h2>
            <p>Vue periodique premium pour comparer les directions et analyser le detail des activites sur une meme feuille.</p>
          </div>
        </div>
        <div className="dt-page-actions dt-page-actions--compact">
          <button type="button" className="ghost-action" onClick={handleExportRecap}>
            Exporter le recapitulatif
          </button>
        </div>
      </section>

      <SummaryPanel items={summaryItems} className="recap-summary-panel" />

      <PeriodSelector
        className="recap-period-panel"
        title="Selection de la periode"
        eyebrow="Periode"
        periodType={periodType}
        periodValue={periodValue}
        periodOptions={periodOptions}
        onPeriodTypeChange={(value) => {
          setPeriodType(value);
          setPeriodValue('all');
        }}
        onPeriodValueChange={setPeriodValue}
      />

      <section className="direction-filter-panel recap-filter-panel">
        <div className="section-heading section-heading--compact">
          <div>
            <span className="eyebrow">Filtres</span>
            <h3>Affiner le recapitulatif</h3>
          </div>
          <button type="button" className="ghost-action" onClick={resetFilters}>
            Reinitialiser les filtres
          </button>
        </div>

        <div className="filter-grid recap-filter-panel__grid">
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

          <label className="field field--wide recap-search-field">
            <span>Recherche</span>
            <input
              type="search"
              value={filters.search}
              onChange={(event) => updateFilterValue('search', event.target.value)}
              placeholder="Activite, tache, responsable, lieu..."
            />
          </label>
        </div>
      </section>

      <RecapTable
        className="recap-table recap-table--summary"
        title="Tableau synthetique par direction"
        columns={directionColumns}
        rows={directionSummary}
        emptyMessage="Aucune activite dans cette selection."
      />

      <RecapTable
        className="recap-table recap-table--detail"
        title="Tableau detaille des activites correspondantes"
        columns={activityColumns}
        rows={filteredActivities}
        emptyMessage="Aucune activite ne correspond aux filtres et a la periode selectionnes."
      />
    </div>
  );
}
