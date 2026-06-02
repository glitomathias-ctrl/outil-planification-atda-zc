const STATUS_CLASS_MAP = {
  'Planifiée': 'planned',
  'Exécutée': 'done',
  'Non exécutée': 'blocked',
  'Non planifiée exécutée': 'surprise',
  'En cours': 'progress'
};

export default function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-badge--${STATUS_CLASS_MAP[status] || 'default'}`}>
      {status}
    </span>
  );
}
