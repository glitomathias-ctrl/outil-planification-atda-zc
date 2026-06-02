import StatusBadge from './StatusBadge.jsx';
import SyncStatusBadge from './SyncStatusBadge.jsx';

export default function ActivityTable({
  activities,
  onEdit,
  onDelete,
  title = 'Tableau de suivi des activités',
  emptyMessage = 'Aucune activité enregistrée pour le moment.'
}) {
  return (
    <section className="table-card table-card--activities">
      <div className="section-heading section-heading--table">
        <div>
          <span className="eyebrow">Suivi</span>
          <h3>{title}</h3>
        </div>
        <div className="table-count">{activities.length} ligne(s)</div>
      </div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Direction</th>
            <th>Activité</th>
            <th>Tâche</th>
            <th>Responsable</th>
            <th>Date début</th>
            <th>Date fin</th>
            <th>Niveau d'exécution</th>
            <th>Source financement</th>
            <th>Lieu</th>
            <th>Synchronisation</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {activities.length ? (
            activities.map((activity, index) => (
              <tr key={activity.id}>
                <td>{index + 1}</td>
                <td className="cell-dt">{activity.direction}</td>
                <td><span className="cell-act">{activity.activite}</span></td>
                <td><span className="cell-tache">{activity.tache}</span></td>
                <td className="cell-resp">{activity.responsable}</td>
                <td className="cell-date">{activity.dateDebut}</td>
                <td className="cell-date">{activity.dateFin}</td>
                <td><StatusBadge status={activity.niveauExecution} /></td>
                <td><span className="cell-fin">{activity.financement}</span></td>
                <td className="cell-lieu">{activity.lieu}</td>
                <td><SyncStatusBadge status={activity.syncStatus} /></td>
                <td>
                  <div className="table-actions">
                    <button type="button" className="ghost-action ghost-action--highlight" onClick={() => onEdit(activity)}>
                      Modifier
                    </button>
                    <button type="button" className="ghost-action ghost-action--danger" onClick={() => onDelete(activity)}>
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="12">
                <div className="empty-state">
                  {emptyMessage}
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}
