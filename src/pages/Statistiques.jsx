import { useEffect, useMemo, useState } from 'react';
import PeriodSelector from '../components/PeriodSelector.jsx';
import RecapTable from '../components/RecapTable.jsx';
import StatsChart from '../components/StatsChart.jsx';
import SummaryPanel from '../components/SummaryPanel.jsx';
import { directionsOptions, niveauxExecution, sourcesFinancement } from '../data/options.js';
import { useActivities } from '../hooks/useActivities.js';
import { exportStatsToExcel } from '../utils/exportUtils.js';
import { filterActivities, filterActivitiesByPeriod, getPeriodOptions } from '../utils/filtersUtils.js';
import {
  calculateExecutionRateByDirection,
  getActivitiesKpis,
  groupActivitiesByDirection,
  groupActivitiesByFunding,
  groupActivitiesByFundingAnalysis,
  groupActivitiesByMonth,
  groupActivitiesByStatus
} from '../utils/statsUtils.js';

const STATS_FILTERS = {
  direction: '',
  status: '',
  funding: '',
  search: '',
  startDateFrom: '',
  startDateTo: '',
  endDateFrom: '',
  endDateTo: ''
};

export default function Statistiques({ initialDirectionFilter = '' }) {
  const { activities } = useActivities();
  const [periodType, setPeriodType] = useState('month');
  const [periodValue, setPeriodValue] = useState('all');
  const [filters, setFilters] = useState({ ...STATS_FILTERS, direction: initialDirectionFilter });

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
  const directionStats = useMemo(() => groupActivitiesByDirection(filteredActivities), [filteredActivities]);
  const statusStats = useMemo(() => groupActivitiesByStatus(filteredActivities), [filteredActivities]);
  const fundingStats = useMemo(() => groupActivitiesByFunding(filteredActivities), [filteredActivities]);
  const executionRateByDirection = useMemo(() => calculateExecutionRateByDirection(filteredActivities), [filteredActivities]);
  const fundingAnalysis = useMemo(() => groupActivitiesByFundingAnalysis(filteredActivities), [filteredActivities]);
  const monthlyEvolution = useMemo(() => groupActivitiesByMonth(filteredActivities), [filteredActivities]);

  function updateFilterValue(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function resetFilters() {
    setFilters({ ...STATS_FILTERS, direction: initialDirectionFilter });
    setPeriodValue('all');
  }

  function handleExportStatistics() {
    exportStatsToExcel({
      directionStats,
      statusStats,
      fundingAnalysis,
      executionRateByDirection
    });
  }

  const summaryItems = [
    { label: 'Total activites', value: kpis.totalActivities, accent: 'emerald' },
    { label: 'Executees', value: kpis.executedActivities, accent: 'blue' },
    { label: 'Planifiees', value: kpis.plannedActivities, accent: 'amber' },
    { label: 'NP executees', value: kpis.nonPlannedExecutedActivities, accent: 'violet' },
    { label: 'Non executees', value: kpis.nonExecutedActivities, accent: 'rose' },
    { label: "Taux d'execution global", value: `${kpis.executionRate}%`, accent: 'emerald' }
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

  const fundingColumns = [
    { key: 'label', label: 'Source de financement' },
    { key: 'totalActivities', label: 'Total activites' },
    { key: 'executedActivities', label: 'Executees' },
    { key: 'executionRate', label: "Taux d'execution", render: (value) => `${value}%` }
  ];

  return (
    <div className="page-content page-content--stats">
      <section className="dt-page-header-card">
        <div className="dt-page-header-card__identity">
          <div className="dt-page-header-card__avatar">STA</div>
          <div className="dt-page-header-card__copy">
            <span className="eyebrow">Pilotage</span>
            <h2>Statistiques des activites</h2>
            <p>Tableau de bord premium pour analyser les directions, les statuts, les financements et l'evolution des activites.</p>
          </div>
        </div>
        <div className="dt-page-actions dt-page-actions--compact">
          <button type="button" className="ghost-action" onClick={handleExportStatistics}>
            Exporter les statistiques
          </button>
        </div>
      </section>

      <SummaryPanel items={summaryItems} className="stats-summary-panel" />

      <PeriodSelector
        className="stats-period-panel"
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

      <section className="direction-filter-panel stats-filter-panel">
        <div className="section-heading section-heading--compact">
          <div>
            <span className="eyebrow">Filtres</span>
            <h3>Filtres statistiques</h3>
          </div>
          <button type="button" className="ghost-action" onClick={resetFilters}>
            Reinitialiser les filtres
          </button>
        </div>

        <div className="filter-grid stats-filter-panel__grid">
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
        </div>
      </section>

      <section className="chart-grid stats-chart-grid">
        <StatsChart
          title="Activites par direction"
          subtitle="Volume global par direction apres filtrage."
          type="bar"
          data={directionStats}
          dataKey="totalActivities"
          categoryKey="label"
          color="#1d6b52"
        />

        <StatsChart
          title="Repartition par niveau d'execution"
          subtitle="Lecture rapide des statuts d'avancement."
          type="pie"
          data={statusStats}
          dataKey="value"
          categoryKey="label"
        />

        <StatsChart
          title="Activites par source de financement"
          subtitle="Comparaison des volumes par financement."
          type="bar"
          data={fundingStats}
          dataKey="value"
          categoryKey="label"
          color="#f28c28"
        />

        <StatsChart
          title="Taux d'execution par direction"
          subtitle="Performance comparee des directions."
          type="bar"
          data={executionRateByDirection}
          dataKey="executionRate"
          categoryKey="label"
          color="#8a5cf6"
        />

        <StatsChart
          title="Evolution mensuelle des activites"
          subtitle="Tendance mensuelle des activites et des executees."
          type="line"
          data={monthlyEvolution}
          dataKey="totalActivities"
          secondaryDataKey="executedActivities"
          categoryKey="label"
          color="#1d6b52"
        />
      </section>

      <RecapTable
        className="stats-table stats-table--direction"
        title="Analyse par direction"
        columns={directionColumns}
        rows={directionStats}
        emptyMessage="Aucune analyse directionnelle disponible pour cette selection."
      />

      <RecapTable
        className="stats-table stats-table--funding"
        title="Analyse par financement"
        columns={fundingColumns}
        rows={fundingAnalysis}
        emptyMessage="Aucune analyse financement disponible pour cette selection."
      />
    </div>
  );
}
