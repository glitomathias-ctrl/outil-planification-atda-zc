const SYNC_CLASS_MAP = {
  local: 'local',
  synced: 'synced',
  modified: 'modified',
  error: 'error'
};

const SYNC_LABEL_MAP = {
  local: 'Local',
  synced: 'Synchronisé',
  modified: 'Modifié',
  error: 'Erreur'
};

export default function SyncStatusBadge({ status }) {
  return (
    <span className={`sync-badge sync-badge--${SYNC_CLASS_MAP[status] || 'local'}`}>
      {SYNC_LABEL_MAP[status] || 'Local'}
    </span>
  );
}
