const PERIOD_OPTIONS = [
  { value: 'week', label: 'Semaine' },
  { value: 'month', label: 'Mois' },
  { value: 'quarter', label: 'Trimestre' },
  { value: 'semester', label: 'Semestre' },
  { value: 'year', label: 'Annee' }
];

export default function PeriodSelector({
  periodType,
  periodValue,
  periodOptions,
  onPeriodTypeChange,
  onPeriodValueChange,
  className = '',
  title = 'Selection de la periode',
  eyebrow = 'Periode'
}) {
  return (
    <section className={`filter-card ${className}`.trim()}>
      <div className="section-heading section-heading--compact">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h3>{title}</h3>
        </div>
      </div>

      <div className="filter-grid filter-grid--compact">
        <label className="field">
          <span>Type de periode</span>
          <select value={periodType} onChange={(event) => onPeriodTypeChange(event.target.value)}>
            {PERIOD_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>

        <label className="field field--wide">
          <span>Periode disponible</span>
          <select value={periodValue} onChange={(event) => onPeriodValueChange(event.target.value)}>
            <option value="all">Toutes les periodes</option>
            {periodOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
