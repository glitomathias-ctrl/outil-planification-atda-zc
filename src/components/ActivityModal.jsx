const EMPTY_ACTIVITY = {
  direction: '',
  activite: '',
  tache: '',
  responsable: '',
  dateDebut: '',
  dateFin: '',
  niveauExecution: '',
  financement: '',
  lieu: ''
};

export default function ActivityModal({
  isOpen,
  mode = 'create',
  values = EMPTY_ACTIVITY,
  onChange,
  onSubmit,
  onClose,
  directionOptions,
  statusOptions,
  fundingOptions
}) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-card__header">
          <div>
            <span className="eyebrow">Saisie</span>
            <h3 id="activity-modal-title">
              {mode === 'edit' ? "Modifier l'activité" : 'Ajouter une activité'}
            </h3>
          </div>
          <button type="button" className="ghost-action" onClick={onClose}>
            Annuler
          </button>
        </div>

        <form className="activity-form activity-form--modal" onSubmit={onSubmit}>
          <label className="field">
            <span>Direction</span>
            <select value={values.direction} onChange={(event) => onChange('direction', event.target.value)} required>
              <option value="">Selectionner</option>
              {directionOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>

          <label className="field field--wide">
            <span>Activité</span>
            <input value={values.activite} onChange={(event) => onChange('activite', event.target.value)} required />
          </label>

          <label className="field field--wide">
            <span>Tâche</span>
            <textarea value={values.tache} onChange={(event) => onChange('tache', event.target.value)} rows="3" required />
          </label>

          <label className="field">
            <span>Responsable</span>
            <input value={values.responsable} onChange={(event) => onChange('responsable', event.target.value)} required />
          </label>

          <label className="field">
            <span>Date début</span>
            <input type="date" value={values.dateDebut} onChange={(event) => onChange('dateDebut', event.target.value)} required />
          </label>

          <label className="field">
            <span>Date fin</span>
            <input type="date" value={values.dateFin} onChange={(event) => onChange('dateFin', event.target.value)} required />
          </label>

          <label className="field">
            <span>Niveau d'exécution</span>
            <select value={values.niveauExecution} onChange={(event) => onChange('niveauExecution', event.target.value)} required>
              <option value="">Selectionner</option>
              {statusOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Source de financement</span>
            <select value={values.financement} onChange={(event) => onChange('financement', event.target.value)} required>
              <option value="">Selectionner</option>
              {fundingOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Lieu</span>
            <input value={values.lieu} onChange={(event) => onChange('lieu', event.target.value)} required />
          </label>

          <div className="form-actions">
            <button type="submit" className="primary-action">
              {mode === 'edit' ? 'Enregistrer' : 'Enregistrer'}
            </button>
            <button type="button" className="ghost-action" onClick={onClose}>
              Annuler
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
