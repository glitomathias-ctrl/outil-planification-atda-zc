import DirectionPremiumCard from '../components/DirectionPremiumCard.jsx';
import GlobalPremiumCard from '../components/GlobalPremiumCard.jsx';
import { initialDirections } from '../data/initialData.js';
import { useActivities } from '../hooks/useActivities.js';
import { getActivitiesKpis, groupActivitiesByDirection } from '../utils/statsUtils.js';

const DIRECTION_THEME_MAP = {
  DG: 'c-dg',
  DP: 'c-dp',
  RCSE: 'c-rcse',
  DAF: 'c-daf',
  PRMP: 'c-prmp',
  AI: 'c-ai',
  DRCA: 'c-drca',
  DAI: 'c-dai',
  CCMP: 'c-ccmp'
};

export default function Accueil({ onNavigate, onOpenDirection }) {
  const { activities } = useActivities();
  const grouped = groupActivitiesByDirection(activities);
  const summary = getActivitiesKpis(activities);
  const groupedMap = new Map(grouped.map((item) => [item.label, item]));

  const directions = initialDirections.map((direction) => {
    const directionActivities = activities.filter((activity) => activity.direction === direction.code);
    const latestActivity = [...directionActivities].sort((left, right) => right.dateDebut.localeCompare(left.dateDebut))[0];

    return {
      ...direction,
      cssClass: DIRECTION_THEME_MAP[direction.code],
      activePeriod: latestActivity?.mois || 'Aucune activité récente',
      metrics: groupedMap.get(direction.code) || {
        label: direction.code,
        totalActivities: 0,
        executedActivities: 0,
        plannedActivities: 0,
        nonExecutedActivities: 0,
        nonPlannedExecutedActivities: 0,
        inProgressActivities: 0,
        executionRate: 0
      }
    };
  });

  return (
    <div className="page-content">
      <section className="home-hero-card">
        <div>
          <span className="eyebrow">ATDA Zou-Couffo · Planification 2026</span>
          <h2>Planification & suivi des activités</h2>
          <p>Accueil premium avancé inspiré de l’ancienne application, avec cartes riches, actions rapides et lecture immédiate des directions.</p>
        </div>
        <div className="home-hero-card__chips">
          <div className="hero-summary__item">
            <span>Directions</span>
            <strong>{directions.length}</strong>
          </div>
          <div className="hero-summary__item">
            <span>Total activités</span>
            <strong>{summary.totalActivities}</strong>
          </div>
          <div className="hero-summary__item">
            <span>Taux global</span>
            <strong>{summary.executionRate}%</strong>
          </div>
        </div>
      </section>

      <section className="direction-grid direction-grid--home">
        {directions.map((direction) => (
          <DirectionPremiumCard
            key={direction.code}
            direction={direction}
            metrics={direction.metrics}
            activePeriod={direction.activePeriod}
            onOpen={onOpenDirection}
            onNavigate={onNavigate}
          />
        ))}
        <GlobalPremiumCard summary={summary} onNavigate={onNavigate} />
      </section>
    </div>
  );
}
