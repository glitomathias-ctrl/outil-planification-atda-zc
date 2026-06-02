export default function DirectionCard({ direction, metrics, activePeriod, onOpen, onNavigate }) {
  return (
    <article className={`direction-card direction-card--rich ${direction.cssClass || ''}`} style={{ '--accent': direction.color }}>
      <div className="direction-card__topline" />
      <div className="direction-card__header">
        <div>
          <div className="direction-card__avatar">{direction.code}</div>
          <div className="direction-card__week-badge">{activePeriod || 'Periode active'}</div>
        </div>
        <button type="button" className="ghost-action ghost-action--highlight" onClick={() => onOpen(direction.code)}>
          Feuille
        </button>
      </div>

      <h2>{direction.code}</h2>
      <p>{direction.name}</p>

      <div className="direction-card__stats direction-card__stats--five">
        <span><strong>{metrics.totalActivities}</strong><small>Total</small></span>
        <span><strong>{metrics.executedActivities}</strong><small>Exécutées</small></span>
        <span><strong>{metrics.plannedActivities}</strong><small>Planifiées</small></span>
        <span><strong>{metrics.nonPlannedExecutedActivities}</strong><small>NP exécutées</small></span>
        <span><strong>{metrics.nonExecutedActivities}</strong><small>Non exécutées</small></span>
      </div>

      <div className="progress-label">
        <span>Taux d'exécution</span>
        <b>{metrics.executionRate}%</b>
      </div>
      <div className="progress-track"><i style={{ width: `${metrics.executionRate}%` }} /></div>

      <div className="trend-strip" aria-hidden="true">
        <span style={{ width: `${metrics.totalActivities ? (metrics.executedActivities / metrics.totalActivities) * 100 : 0}%` }} className="trend-strip__done" />
        <span style={{ width: `${metrics.totalActivities ? (metrics.plannedActivities / metrics.totalActivities) * 100 : 0}%` }} className="trend-strip__planned" />
        <span style={{ width: `${metrics.totalActivities ? (metrics.nonPlannedExecutedActivities / metrics.totalActivities) * 100 : 0}%` }} className="trend-strip__surprise" />
        <span style={{ width: `${metrics.totalActivities ? (metrics.nonExecutedActivities / metrics.totalActivities) * 100 : 0}%` }} className="trend-strip__blocked" />
      </div>

      <div className="card-action-strip">
        <button type="button" className="dt-action-btn" onClick={() => onOpen(direction.code)}>
          <span className="dab-icon">Feuille</span><span className="dab-lbl">Feuille</span>
        </button>
        <button type="button" className="dt-action-btn" onClick={() => onNavigate('recap', { direction: direction.code })}>
          <span className="dab-icon">Récap</span><span className="dab-lbl">Récap</span>
        </button>
        <button type="button" className="dt-action-btn" onClick={() => onOpen(direction.code, { openModal: true })}>
          <span className="dab-icon">Saisie</span><span className="dab-lbl">Saisie</span>
        </button>
        <button type="button" className="dt-action-btn" onClick={() => onNavigate('donnees', { direction: direction.code })}>
          <span className="dab-icon">Données</span><span className="dab-lbl">Données</span>
        </button>
        <button type="button" className="dt-action-btn" onClick={() => onNavigate('stats', { direction: direction.code })}>
          <span className="dab-icon">Stats</span><span className="dab-lbl">Stats</span>
        </button>
      </div>
    </article>
  );
}
