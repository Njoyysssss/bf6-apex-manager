import type { ReactElement } from 'react';
import { useAppStore } from './store';
import type { ViewId } from './types';
import {
  IconDashboard,
  IconLoadout,
  IconSensitivity,
  IconKeybinds,
  IconTracker,
  IconProfiles,
  IconSettings,
  IconMeta,
  IconRecoil,
  IconCompare,
} from './components/Icons';
import { Dashboard } from './components/Dashboard';
import { Loadouts } from './components/Loadouts';
import { Sensitivity } from './components/Sensitivity';
import { Keybinds } from './components/Keybinds';
import { Tracker } from './components/Tracker';
import { Profiles } from './components/Profiles';
import { Settings } from './components/Settings';
import { WeaponsDB } from './components/WeaponsDB';
import { Vehicles } from './components/Vehicles';
import { Meta } from './components/Meta';
import { Recoil } from './components/Recoil';
import { Compare } from './components/Compare';
import { useMeta } from './meta';
import { useTheme } from './theme';

const NAV: { id: ViewId; label: string; icon: () => ReactElement }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: IconDashboard },
  { id: 'loadouts', label: 'Loadouts', icon: IconLoadout },
  { id: 'weapons', label: 'Weapons DB', icon: IconLoadout },
  { id: 'vehicles', label: 'Vehicles', icon: IconLoadout },
  { id: 'meta', label: 'Meta Feed', icon: IconMeta },
  { id: 'sensitivity', label: 'Sensitivity', icon: IconSensitivity },
  { id: 'recoil', label: 'Recoil Charts', icon: IconRecoil },
  { id: 'compare', label: 'Compare', icon: IconCompare },
  { id: 'keybinds', label: 'Keybinds', icon: IconKeybinds },
  { id: 'tracker', label: 'Progress', icon: IconTracker },
  { id: 'profiles', label: 'Profiles', icon: IconProfiles },
  { id: 'settings', label: 'Settings', icon: IconSettings },
];

const TITLES: Record<ViewId, string> = {
  dashboard: 'Dashboard',
  loadouts: 'Class & Loadout Editor',
  weapons: 'Weapons Database — Best Builds',
  vehicles: 'Vehicles — Builds, Settings & Keybinds',
  meta: 'Meta Feed',
  recoil: 'Recoil Charts',
  compare: 'Compare Profiles',
  sensitivity: 'Sensitivity Lab',
  keybinds: 'Control Remapping',
  tracker: 'Progress Tracker',
  profiles: 'Profile Manager',
  settings: 'Settings',
};

function App() {
  const store = useAppStore();
  const meta = useMeta();
  const themeApi = useTheme();
  const { state, activeProfile, setView, toggleSidebar } = store;
  const { currentView, sidebarCollapsed } = state;

  return (
    <div className={`app-shell ${sidebarCollapsed ? 'collapsed' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">BF</div>
          {!sidebarCollapsed && (
            <div className="logo-text">
              Apex <span>Manager</span>
            </div>
          )}
        </div>

        <nav className="nav">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${currentView === item.id ? 'active' : ''}`}
                onClick={() => setView(item.id)}
                title={item.label}
              >
                <Icon />
                {!sidebarCollapsed && <span>{item.label}</span>}
                {item.id === 'meta' && meta.hasUnseen && <span className="nav-dot" title="New meta updates" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="btn btn-ghost w-full" onClick={toggleSidebar} style={{ justifyContent: sidebarCollapsed ? 'center' : 'flex-start' }}>
            {sidebarCollapsed ? '»' : '« Collapse'}
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-title">{TITLES[currentView]}</div>
          <div className="flex items-center gap-3">
            {activeProfile && (
              <span className="badge badge-info" style={{ textTransform: 'none', letterSpacing: 0 }}>
                {activeProfile.name}
              </span>
            )}
            <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>v0.2.0</span>
          </div>
        </header>

        <div className="content">
          {currentView === 'dashboard' && <Dashboard store={store} />}
          {currentView === 'loadouts' && <Loadouts store={store} />}
          {currentView === 'weapons' && <WeaponsDB meta={meta} />}
          {currentView === 'vehicles' && <Vehicles store={store} meta={meta} />}
          {currentView === 'meta' && <Meta meta={meta} />}
          {currentView === 'recoil' && <Recoil store={store} />}
          {currentView === 'compare' && <Compare store={store} />}
          {currentView === 'sensitivity' && <Sensitivity store={store} />}
          {currentView === 'keybinds' && <Keybinds store={store} />}
          {currentView === 'tracker' && <Tracker store={store} />}
          {currentView === 'profiles' && <Profiles store={store} />}
          {currentView === 'settings' && <Settings store={store} themeApi={themeApi} />}
        </div>
      </main>
    </div>
  );
}

export default App;
