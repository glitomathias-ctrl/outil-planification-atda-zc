export default function GlobalOverviewCard({ summary, onNavigate }) {
  return (
    <article className="direction-card direction-card--global">
      <div className="direction-card__topline" />
      <div className="direction-card__header">
        <div className="direction-card__avatar direction-card__avatar--global">ATDA</div>
        <button type="button" className="ghost-action ghost-action--highlight" onClick={() => onNavigate('donnees')}>
          Ouvrir
        </button>
      </div>

      <h2>Données globales</h2>
      <p>Vue consolidée pour piloter l'ensemble des activités, les filtres, la saisie et les décisions rapides.</p>

      <div className="direction-card__stats direction-card__stats--five">
        <span><strong>{summary.totalActivities}</strong><small>Total</small></span>
        <span><strong>{summary.executedActivities}</strong><small>Exécutées</small></span>
        <span><strong>{summary.plannedActivities}</strong><small>Planifiées</small></span>
        <span><strong>{summary.nonPlannedExecutedActivities}</strong><small>NP exécutées</small></span>
        <span><strong>{summary.nonExecutedActivities}</strong><small>Non exécutées</small></span>
      </div>

      <div className="progress-label">
        <span>Taux d'exécution global</span>
        <b>{summary.executionRate}%</b>
      </div>
      <div className="progress-track"><i style={{ width: `${summary.executionRate}%` }} /></div>

      <div className="card-action-strip card-action-strip--global">
        <button type="button" className="dt-action-btn" onClick={() => onNavigate('recap')}>
          <span className="dab-icon">Récap</span><span className="dab-lbl">Récap</span>
        </button>
        <button type="button" className="dt-action-btn" onClick={() => onNavigate('recap')}>
          <span className="dab-icon">Périodique</span><span className="dab-lbl">Périodique</span>
        </button>
        <button type="button" className="dt-action-btn" onClick={() => onNavigate('donnees')}>
          <span className="dab-icon">Données</span><span className="dab-lbl">Données</span>
        </button>
        <button type="button" className="dt-action-btn" onClick={() => onNavigate('stats')}>
          <span className="dab-icon">Stats</span><span className="dab-lbl">Stats</span>
        </button>
      </div>
    </article>
  );
}
