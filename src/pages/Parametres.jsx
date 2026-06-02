import { useMemo, useRef, useState } from 'react';
import { CalendarDays, Database, FolderSync, Settings2, ShieldCheck, Smartphone } from 'lucide-react';
import { initialDirections } from '../data/initialData.js';
import { niveauxExecution, sourcesFinancement } from '../data/options.js';
import { useActivities } from '../hooks/useActivities.js';
import { getGoogleSheetsConfig, testGoogleSheetsConnection } from '../services/googleSheetsService.js';
import {
  ACTIVITY_COLUMNS,
  GOOGLE_SHEETS_API_KEY,
  GOOGLE_SHEETS_ENABLED,
  GOOGLE_SHEETS_WEB_APP_URL,
  SHEET_NAME
} from '../services/googleSheetsConfig.js';

const APP_NAME = "Outil de planification des activites de l'ATDA ZC";
const ORGANISATION = 'ATDA Zou-Couffo';
const ACTIVE_YEAR = '2026';

function getCurrentMonthLabel() {
  return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(new Date());
}

export default function Parametres({ autoSync }) {
  const {
    activities,
    exportBackup,
    importBackup,
    restoreDemoActivities,
    resetToInitialActivities
  } = useActivities();
  const [activePeriod, setActivePeriod] = useState(getCurrentMonthLabel());
  const [testResult, setTestResult] = useState(null);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const fileInputRef = useRef(null);
  const googleSheetsConfig = getGoogleSheetsConfig();

  const responsables = useMemo(
    () => [...new Set(activities.map((activity) => activity.responsable).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [activities]
  );

  function handleExportBackup() {
    const backupContent = exportBackup();
    const blob = new Blob([backupContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'outil-planification-atda-zc-backup.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportBackup(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const content = await file.text();
    importBackup(content);
    event.target.value = '';
  }

  async function handleTestConnection() {
    setIsTestingConnection(true);
    setTestResult({ type: 'info', message: 'Test de connexion en cours...', sheets: [] });

    const result = await testGoogleSheetsConnection();

    setTestResult({
      type: result.success ? 'success' : 'error',
      message: result.message,
      sheets: Array.isArray(result.data?.sheets) ? result.data.sheets : []
    });
    setIsTestingConnection(false);
  }

  return (
    <div className="page-content page-content--settings">
      <section className="dt-page-header-card dt-page-header-card--global">
        <div className="dt-page-header-card__identity">
          <div className="dt-page-header-card__avatar dt-page-header-card__avatar--global">CFG</div>
          <div className="dt-page-header-card__copy">
            <span className="eyebrow">Configuration</span>
            <h2>Parametres de l'application</h2>
            <p>Preparation de la personnalisation, des referentiels et de la future synchronisation Google Sheets.</p>
          </div>
        </div>
      </section>

      <section className="settings-grid">
        <article className="settings-card">
          <div className="settings-card__heading">
            <div className="settings-card__icon"><Settings2 size={18} /></div>
            <div>
              <span className="eyebrow">Informations generales</span>
              <h3>Configuration active</h3>
            </div>
          </div>
          <div className="settings-list">
            <div><span>Nom de l'application</span><strong>{APP_NAME}</strong></div>
            <div><span>Organisation</span><strong>{ORGANISATION}</strong></div>
            <div><span>Annee active</span><strong>{ACTIVE_YEAR}</strong></div>
            <label className="field">
              <span>Periode active</span>
              <input value={activePeriod} onChange={(event) => setActivePeriod(event.target.value)} />
            </label>
          </div>
        </article>

        <article className="settings-card settings-card--wide">
          <div className="settings-card__heading">
            <div className="settings-card__icon"><ShieldCheck size={18} /></div>
            <div>
              <span className="eyebrow">Directions</span>
              <h3>Directions configurees</h3>
            </div>
          </div>
          <div className="settings-direction-list">
            {initialDirections.map((direction) => (
              <div key={direction.code} className="settings-direction-item">
                <span className="settings-direction-chip" style={{ background: direction.color }}>{direction.code}</span>
                <div className="settings-direction-copy">
                  <strong>{direction.name}</strong>
                  <small>{direction.color}</small>
                </div>
                <span className="sync-badge sync-badge--synced">Actif</span>
              </div>
            ))}
          </div>
        </article>

        <article className="settings-card">
          <div className="settings-card__heading">
            <div className="settings-card__icon"><CalendarDays size={18} /></div>
            <div>
              <span className="eyebrow">Referentiels</span>
              <h3>Listes de reference</h3>
            </div>
          </div>
          <div className="settings-tag-groups">
            <div>
              <strong>Niveaux d'execution</strong>
              <div className="settings-tags">
                {niveauxExecution.map((item) => (
                  <span key={item} className="settings-tag">{item}</span>
                ))}
              </div>
            </div>
            <div>
              <strong>Sources de financement</strong>
              <div className="settings-tags">
                {sourcesFinancement.map((item) => (
                  <span key={item} className="settings-tag">{item}</span>
                ))}
              </div>
            </div>
            <div>
              <strong>Responsables</strong>
              <div className="settings-tags">
                {responsables.length ? responsables.map((item) => (
                  <span key={item} className="settings-tag">{item}</span>
                )) : <span className="settings-tag">Aucun responsable detecte</span>}
              </div>
            </div>
          </div>
        </article>

        <article className="settings-card">
          <div className="settings-card__heading">
            <div className="settings-card__icon"><Database size={18} /></div>
            <div>
              <span className="eyebrow">Donnees locales</span>
              <h3>Sauvegarde et restauration</h3>
            </div>
          </div>
          <div className="settings-action-list">
            <button type="button" className="ghost-action" onClick={handleExportBackup}>
              Exporter sauvegarde JSON
            </button>
            <button type="button" className="ghost-action" onClick={() => fileInputRef.current?.click()}>
              Importer sauvegarde JSON
            </button>
            <button type="button" className="ghost-action" onClick={restoreDemoActivities}>
              Restaurer les donnees de demonstration
            </button>
            <button type="button" className="ghost-action ghost-action--danger" onClick={resetToInitialActivities}>
              Reinitialiser donnees locales
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden-file-input"
              onChange={handleImportBackup}
            />
          </div>
        </article>

        <article className="settings-card settings-card--wide">
          <div className="settings-card__heading">
            <div className="settings-card__icon"><FolderSync size={18} /></div>
            <div>
              <span className="eyebrow">Preparation Google Sheets</span>
              <h3>Connexion future</h3>
            </div>
          </div>
          <div className="settings-list">
            <div><span>Statut</span><strong>{googleSheetsConfig.configured ? 'Configure' : 'Non connecte'}</strong></div>
            <div><span>Feuille attendue</span><strong>{SHEET_NAME}</strong></div>
            <div><span>URL Web App Google Sheets</span><strong>{GOOGLE_SHEETS_WEB_APP_URL || 'Non configuree pour le moment'}</strong></div>
            <div><span>Cle API</span><strong>{GOOGLE_SHEETS_API_KEY || 'Non configuree'}</strong></div>
            <div><span>Connexion active</span><strong>{GOOGLE_SHEETS_ENABLED ? 'Oui' : 'Non'}</strong></div>
          </div>
          <div className="settings-columns-block">
            <strong>Colonnes attendues</strong>
            <div className="settings-tags">
              {ACTIVITY_COLUMNS.map((column) => (
                <span key={column} className="settings-tag">{column}</span>
              ))}
            </div>
          </div>
          <div className="settings-action-list settings-action-list--inline">
            <button type="button" className="ghost-action" onClick={handleTestConnection} disabled={isTestingConnection}>
              {isTestingConnection ? 'Test en cours...' : 'Tester la connexion Google Sheets'}
            </button>
          </div>
          {testResult ? (
            <div className={`notice-banner notice-banner--${testResult.type}`}>
              <strong>{testResult.message}</strong>
              {testResult.sheets.length ? (
                <span> Feuilles detectees : {testResult.sheets.join(', ')}</span>
              ) : null}
            </div>
          ) : null}
        </article>

        <article className="settings-card settings-card--wide">
          <div className="settings-card__heading">
            <div className="settings-card__icon"><FolderSync size={18} /></div>
            <div>
              <span className="eyebrow">Synchronisation automatique</span>
              <h3>Statut et pilotage</h3>
            </div>
          </div>
          <div className="settings-list">
            <div><span>Statut</span><strong>{autoSync?.statusLabel || 'Inactif'}</strong></div>
            <div><span>Synchronisation automatique</span><strong>{autoSync?.autoSyncEnabled ? 'Activee' : 'Inactive'}</strong></div>
            <div><span>Derniere synchronisation</span><strong>{autoSync?.lastSyncedAt || 'Aucune'}</strong></div>
            <div><span>Activites en attente</span><strong>{autoSync?.pendingCount ?? 0}</strong></div>
            <div><span>Dernier volume synchronise</span><strong>{autoSync?.lastSyncedCount ?? 0}</strong></div>
            <div><span>Statut reseau</span><strong>{autoSync?.isOnline ? 'En ligne' : 'Hors ligne'}</strong></div>
            <div><span>Derniere erreur</span><strong>{autoSync?.lastError || 'Aucune'}</strong></div>
          </div>
          <div className="settings-action-list settings-action-list--inline">
            <button type="button" className="ghost-action" onClick={() => autoSync?.syncNow({ reason: 'manual' })}>
              Synchroniser maintenant
            </button>
            <button type="button" className="ghost-action" onClick={handleTestConnection} disabled={isTestingConnection}>
              {isTestingConnection ? 'Test en cours...' : 'Tester la connexion Google Sheets'}
            </button>
          </div>
          <div className={`notice-banner notice-banner--${autoSync?.syncState === 'error' || autoSync?.syncState === 'offline' ? 'error' : 'info'}`}>
            {autoSync?.progressLabel || autoSync?.lastMessage || 'Synchronisation automatique activee.'}
          </div>
        </article>

        <article className="settings-card">
          <div className="settings-card__heading">
            <div className="settings-card__icon"><Smartphone size={18} /></div>
            <div>
              <span className="eyebrow">Application mobile / PWA</span>
              <h3>Installation hors ligne</h3>
            </div>
          </div>
          <div className="settings-list">
            <div><span>Mode installable</span><strong>Prepare</strong></div>
            <div><span>Donnees locales</span><strong>Disponibles hors ligne</strong></div>
            <div><span>Synchronisation</span><strong>Reprise automatique au retour en ligne</strong></div>
            <div><span>Demarrage</span><strong>Ouverture plein ecran en mode application</strong></div>
          </div>
          <div className="notice-banner notice-banner--info">
            Ajoutez l'application a l'ecran d'accueil sur mobile ou utilisez l'option d'installation du navigateur sur ordinateur.
          </div>
        </article>
      </section>
    </div>
  );
}
