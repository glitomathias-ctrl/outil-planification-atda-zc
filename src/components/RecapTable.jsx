import StatusBadge from './StatusBadge.jsx';

export default function RecapTable({ title, columns, rows, emptyMessage = 'Aucune donnee disponible.', className = '' }) {
  return (
    <section className={`table-card table-card--activities ${className}`.trim()}>
      <div className="section-heading section-heading--table">
        <div>
          <span className="eyebrow">Tableau</span>
          <h3>{title}</h3>
        </div>
        <div className="table-count">{rows.length} ligne(s)</div>
      </div>

      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row, rowIndex) => (
              <tr key={row.id || row.label || rowIndex}>
                {columns.map((column) => {
                  const value = row[column.key];

                  if (column.type === 'index') {
                    return <td key={column.key} className={column.className}>{rowIndex + 1}</td>;
                  }

                  if (column.type === 'status') {
                    return (
                      <td key={column.key} className={column.className}>
                        <StatusBadge status={value} />
                      </td>
                    );
                  }

                  if (typeof column.render === 'function') {
                    return <td key={column.key} className={column.className}>{column.render(value, row, rowIndex)}</td>;
                  }

                  return <td key={column.key} className={column.className}>{value}</td>;
                })}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length}>
                <div className="empty-state">{emptyMessage}</div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}
