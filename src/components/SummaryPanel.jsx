import KpiCard from './KpiCard.jsx';

export default function SummaryPanel({ items, className = '' }) {
  return (
    <section className={`stats-grid stats-grid--five ${className}`.trim()}>
      {items.map((item) => (
        <KpiCard
          key={item.label}
          label={item.label}
          value={item.value}
          accent={item.accent}
        />
      ))}
    </section>
  );
}
