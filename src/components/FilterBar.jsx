export default function FilterBar({
  filters,
  onChange,
  onReset,
  directionOptions,
  statusOptions,
  fundingOptions
}) {
  return (
    <section className="filter-card">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Filtres</span>
          <h3>Barre de filtres</h3>
        </div>
        <button type="button" className="ghost-action" onClick={onReset}>
          Reinitialiser
        </button>
      </div>

      <div className="filter-grid">
        <label className="field">
          <span>Direction</span>
          <select value={filters.direction} onChange={(event) => onChange('direction', event.target.value)}>
            <option value="">Toutes</option>
            {directionOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Niveau d'execution</span>
          <select value={filters.status} onChange={(event) => onChange('status', event.target.value)}>
            <option value="">Tous</option>
            {statusOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Source de financement</span>
          <select value={filters.funding} onChange={(event) => onChange('funding', event.target.value)}>
            <option value="">Toutes</option>
            {fundingOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>

        <label className="field field--wide">
          <span>Recherche textuelle</span>
          <input
            type="search"
            value={filters.search}
            onChange={(event) => onChange('search', event.target.value)}
            placeholder="Activite, tache, responsable, lieu..."
          />
        </label>

        <label className="field">
          <span>Date debut min</span>
          <input
            type="date"
            value={filters.startDateFrom}
            onChange={(event) => onChange('startDateFrom', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Date debut max</span>
          <input
            type="date"
            value={filters.startDateTo}
            onChange={(event) => onChange('startDateTo', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Date fin min</span>
          <input
            type="date"
            value={filters.endDateFrom}
            onChange={(event) => onChange('endDateFrom', event.target.value)}
          />
        </label>

        <label className="field">
          <span>Date fin max</span>
          <input
            type="date"
            value={filters.endDateTo}
            onChange={(event) => onChange('endDateTo', event.target.value)}
          />
        </label>
      </div>
    </section>
  );
}
