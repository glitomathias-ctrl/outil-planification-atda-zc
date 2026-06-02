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

export default function ActivityForm({
  isOpen,
  values,
  onChange,
  onSubmit,
  onToggle,
  directionOptions,
  statusOptions,
  fundingOptions
}) {
  return (
    <section className="form-card">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Saisie</span>
          <h3>Nouvelle activite</h3>
        </div>
        <button type="button" className="primary-action" onClick={onToggle}>
          {isOpen ? 'Fermer le formulaire' : 'Ajouter une activité'}
        </button>
      </div>

      {isOpen ? (
        <form className="activity-form" onSubmit={onSubmit}>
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
            <button type="submit" className="primary-action">Enregistrer l'activité</button>
            <button type="button" className="ghost-action" onClick={() => Object.entries(EMPTY_ACTIVITY).forEach(([key, value]) => onChange(key, value))}>
              Vider
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
