import { useEffect, useMemo, useState } from 'react';
import ActivityModal from '../components/ActivityModal.jsx';
import ActivityTable from '../components/ActivityTable.jsx';
import SummaryPanel from '../components/SummaryPanel.jsx';
import { initialDirections } from '../data/initialData.js';
import { niveauxExecution, sourcesFinancement } from '../data/options.js';
import { useActivities } from '../hooks/useActivities.js';
import { exportDirectionToExcel } from '../utils/exportUtils.js';
import { filterActivities, filterActivitiesByPeriod, getPeriodOptions } from '../utils/filtersUtils.js';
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

const PERIOD_OPTIONS = [
  { value: 'week', label: 'Semaine' },
  { value: 'month', label: 'Mois' },
  { value: 'quarter', label: 'Trimestre' },
  { value: 'semester', label: 'Semestre' },
  { value: 'year', label: 'Année' }
];

export default function DirectionPage({ directionCode, openModalOnLoad = false, onNavigate }) {
  const { activities, addActivity, updateActivity, deleteActivity } = useActivities();
  const [periodType, setPeriodType] = useState('week');
  const [periodValue, setPeriodValue] = useState('all');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(openModalOnLoad);
  const [modalMode, setModalMode] = useState('create');
  const [modalValues, setModalValues] = useState({ ...EMPTY_ACTIVITY, direction: directionCode });
  const [editingId, setEditingId] = useState(null);

  const directionMeta = initialDirections.find((direction) => direction.code === directionCode);
  const directionActivities = useMemo(
    () => activities.filter((activity) => activity.direction === directionCode),
    [activities, directionCode]
  );
  const periodOptions = useMemo(() => getPeriodOptions(directionActivities, periodType), [directionActivities, periodType]);
  const byPeriod = useMemo(
    () => filterActivitiesByPeriod(directionActivities, periodType, periodValue),
    [directionActivities, periodType, periodValue]
  );
  const filteredActivities = useMemo(
    () => filterActivities(byPeriod, { direction: '', status: statusFilter, funding: '', search }),
    [byPeriod, statusFilter, search]
  );
  const kpis = useMemo(() => getActivitiesKpis(filteredActivities), [filteredActivities]);

  useEffect(() => {
    if (openModalOnLoad) {
      setModalMode('create');
      setModalValues({ ...EMPTY_ACTIVITY, direction: directionCode });
      setIsModalOpen(true);
    }
  }, [directionCode, openModalOnLoad]);

  function closeModal() {
    setIsModalOpen(false);
    setModalMode('create');
    setEditingId(null);
    setModalValues({ ...EMPTY_ACTIVITY, direction: directionCode });
  }

  function openCreateModal() {
    setModalMode('create');
    setEditingId(null);
    setModalValues({ ...EMPTY_ACTIVITY, direction: directionCode });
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

  function handleSubmit(event) {
    event.preventDefault();

    if (modalMode === 'edit' && editingId) {
      updateActivity(editingId, modalValues);
    } else {
      addActivity({ ...modalValues, direction: directionCode });
    }

    closeModal();
  }

  function handleDelete(activity) {
    const confirmed = window.confirm(`Supprimer logiquement l'activité "${activity.activite}" ?`);
    if (!confirmed) {
      return;
    }

    deleteActivity(activity.id);
  }

  const summaryItems = [
    { label: 'Total activités', value: kpis.totalActivities, accent: 'emerald' },
    { label: 'Exécutées', value: kpis.executedActivities, accent: 'blue' },
    { label: 'Planifiées', value: kpis.plannedActivities, accent: 'amber' },
    { label: 'NP exécutées', value: kpis.nonPlannedExecutedActivities, accent: 'violet' },
    { label: "Taux d'exécution", value: `${kpis.executionRate}%`, accent: 'rose' }
  ];

  return (
    <div className="page-content page-content--direction">
      <section className={`dt-page-header-card ${directionMeta?.cssClass || ''}`} style={{ '--accent': directionMeta?.color || '#1d6b52' }}>
        <div className="dt-page-header-card__identity">
          <div className="dt-page-header-card__avatar">{directionCode}</div>
          <div className="dt-page-header-card__copy">
            <span className="eyebrow">Feuille directionnelle</span>
            <h2>{directionMeta?.name || directionCode}</h2>
            <p>Interface opérationnelle inspirée de l'ancienne feuille individuelle, avec filtres, saisie et suivi.</p>
          </div>
        </div>
        <div className="dt-page-actions dt-page-actions--compact">
          <button type="button" className="ghost-action" onClick={() => onNavigate('recap', { direction: directionCode })}>
            Récap Semaine
          </button>
          <button type="button" className="ghost-action" onClick={() => onNavigate('recap', { direction: directionCode })}>
            Récap Périodique
          </button>
          <button type="button" className="primary-action" onClick={openCreateModal}>
            Ajouter une activité
          </button>
          <button
            type="button"
            className="ghost-action"
            onClick={() => exportDirectionToExcel(directionCode, filteredActivities)}
          >
            Export Excel
          </button>
          <button type="button" className="ghost-action" onClick={() => onNavigate('accueil')}>
            Retour Accueil
          </button>
        </div>
      </section>

      <SummaryPanel items={summaryItems} className="direction-summary-panel" />

      <section className="direction-filter-panel">
        <div className="section-heading section-heading--compact">
          <div>
            <span className="eyebrow">Filtres</span>
            <h3>Filtrage directionnel</h3>
          </div>
        </div>
        <div className="filter-grid direction-filter-panel__grid">
          <label className="field">
            <span>Période</span>
            <select
              value={periodType}
              onChange={(event) => {
                setPeriodType(event.target.value);
                setPeriodValue('all');
              }}
            >
              {PERIOD_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Valeur</span>
            <select value={periodValue} onChange={(event) => setPeriodValue(event.target.value)}>
              <option value="all">Toutes</option>
              {periodOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Statut</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="">Tous</option>
              {niveauxExecution.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Recherche</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Activité, tâche, responsable..."
            />
          </label>
        </div>
      </section>

      <ActivityTable
        title={`Tableau des activités — ${directionCode}`}
        emptyMessage="Aucune activité pour cette direction."
        activities={filteredActivities}
        onEdit={openEditModal}
        onDelete={handleDelete}
      />

      <ActivityModal
        isOpen={isModalOpen}
        mode={modalMode}
        values={modalValues}
        onChange={(key, value) => setModalValues((current) => ({ ...current, [key]: value }))}
        onSubmit={handleSubmit}
        onClose={closeModal}
        directionOptions={[directionCode]}
        statusOptions={niveauxExecution}
        fundingOptions={sourcesFinancement}
      />
    </div>
  );
}
