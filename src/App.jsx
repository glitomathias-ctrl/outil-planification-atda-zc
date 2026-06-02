import { useMemo, useState } from 'react';
import { BarChart3, Database, Home, LayoutDashboard, Settings } from 'lucide-react';
import AppNavigation from './components/AppNavigation.jsx';
import Topbar from './components/Topbar.jsx';
import { ActivitiesProvider, useActivities } from './hooks/useActivities.js';
import { useAutoSync } from './hooks/useAutoSync.js';
import Accueil from './pages/Accueil.jsx';
import DirectionPage from './pages/DirectionPage.jsx';
import DonneesGlobales from './pages/DonneesGlobales.jsx';
import Parametres from './pages/Parametres.jsx';
import Recapitulatif from './pages/Recapitulatif.jsx';
import Statistiques from './pages/Statistiques.jsx';

const NAV_ITEMS = [
  { id: 'accueil', label: 'Accueil', mobileLabel: 'Accueil', icon: Home },
  { id: 'donnees', label: 'Donnees globales', mobileLabel: 'Donnees', icon: Database },
  { id: 'recap', label: 'Recapitulatif', mobileLabel: 'Recap', icon: LayoutDashboard },
  { id: 'stats', label: 'Statistiques', mobileLabel: 'Stats', icon: BarChart3 },
  { id: 'parametres', label: 'Parametres', mobileLabel: 'Reglages', icon: Settings }
];

function normalizeView(view) {
  if (typeof view === 'string') {
    return { id: view };
  }

  return view;
}

function AppShell() {
  const [activeView, setActiveView] = useState({ id: 'accueil' });
  const activitiesStore = useActivities();
  const autoSync = useAutoSync({
    allActivities: activitiesStore.allActivities,
    markActivitiesAsSynced: activitiesStore.markActivitiesAsSynced
  });

  const activeTitle = useMemo(() => {
    if (activeView.id === 'direction') {
      return `Direction ${activeView.directionCode || ''}`.trim();
    }

    return NAV_ITEMS.find((item) => item.id === activeView.id)?.label ?? 'Accueil';
  }, [activeView]);

  function navigateTo(id, payload = {}) {
    setActiveView({ id, ...payload });
  }

  function openDirection(directionCode, payload = {}) {
    setActiveView({ id: 'direction', directionCode, ...payload });
  }

  function renderPage() {
    switch (activeView.id) {
      case 'donnees':
        return (
          <DonneesGlobales
            initialDirectionFilter={activeView.direction || ''}
            autoSync={autoSync}
          />
        );
      case 'recap':
        return <Recapitulatif initialDirectionFilter={activeView.direction || ''} />;
      case 'stats':
        return <Statistiques initialDirectionFilter={activeView.direction || ''} />;
      case 'parametres':
        return <Parametres autoSync={autoSync} />;
      case 'direction':
        return (
          <DirectionPage
            directionCode={activeView.directionCode}
            openModalOnLoad={Boolean(activeView.openModal)}
            onNavigate={navigateTo}
          />
        );
      default:
        return <Accueil onNavigate={navigateTo} onOpenDirection={openDirection} />;
    }
  }

  return (
    <div className="app-shell">
      <Topbar
        title="Outil de planification des activites de l'ATDA ZC"
        subtitle={activeTitle}
        syncLabel={autoSync.statusLabel}
      />

      <main className="app-main">
        <AppNavigation items={NAV_ITEMS} activePage={activeView.id} onNavigate={(id) => setActiveView(normalizeView(id))} />

        <section className="page-frame">
          {renderPage()}
        </section>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ActivitiesProvider>
      <AppShell />
    </ActivitiesProvider>
  );
}
