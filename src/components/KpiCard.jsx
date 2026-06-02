export default function KpiCard({ label, value, accent = 'default' }) {
  return (
    <article className={`metric-card metric-card--${accent}`}>
      <strong>{value}</strong>
      <span>{label}</span>
    </article>
  );
}
