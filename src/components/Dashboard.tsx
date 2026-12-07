import type { AppStore } from '../store';
import { IconPlus } from './Icons';

export function Dashboard({ store }: { store: AppStore }) {
  const { activeProfile, setView } = store;
  if (!activeProfile) return <div className="empty">No active profile</div>;

  const completedTasks = activeProfile.tasks.filter((t) => t.status === 'completed').length;
  const totalTasks = activeProfile.tasks.length;
  const inProgress = activeProfile.tasks.filter((t) => t.status === 'in_progress').length;
  const latestVersion = activeProfile.versions[activeProfile.versions.length - 1];

  return (
    <div className="flex flex-col gap-4">
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Active Profile</div>
          <div className="stat-value" style={{ fontSize: 18 }}>{activeProfile.name}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Classes / Loadouts</div>
          <div className="stat-value">
            {activeProfile.classes.length} / {activeProfile.classes.reduce((a, c) => a + c.loadouts.length, 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Tasks Completed</div>
          <div className="stat-value">{completedTasks}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>/{totalTasks}</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Profile Version</div>
          <div className="stat-value">v{latestVersion?.version ?? 1}</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Quick Actions</div>
          </div>
          <div className="flex flex-col gap-2">
            <button className="btn btn-secondary w-full" onClick={() => setView('loadouts')}>
              Edit Class Loadouts
            </button>
            <button className="btn btn-secondary w-full" onClick={() => setView('sensitivity')}>
              Tune Sensitivity Curves
            </button>
            <button className="btn btn-secondary w-full" onClick={() => setView('keybinds')}>
              Remap Controls
            </button>
            <button className="btn btn-secondary w-full" onClick={() => setView('tracker')}>
              View Progress Tracker
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Changes</div>
            <button className="btn btn-ghost btn-sm" onClick={() => setView('profiles')}>View all</button>
          </div>
          <div className="flex flex-col gap-1">
            {[...activeProfile.versions].reverse().slice(0, 5).map((v) => (
              <div key={v.id} className="version-item">
                <div>
                  <div style={{ fontWeight: 500 }}>v{v.version}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{v.changeSummary}</div>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                  {new Date(v.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
            {activeProfile.versions.length === 0 && (
              <div className="empty" style={{ padding: '1rem' }}>No history yet</div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Priority Tasks</div>
          <button className="btn btn-ghost btn-sm" onClick={() => setView('tracker')}>Open Tracker</button>
        </div>
        {activeProfile.tasks
          .filter((t) => t.status !== 'completed')
          .sort((a, b) => a.priority - b.priority)
          .slice(0, 4)
          .map((t) => (
            <div key={t.id} className="task-item">
              <div className={`task-check ${t.status}`} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500 }}>{t.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.actionableTodo}</div>
              </div>
              <span className={`badge badge-${t.status === 'in_progress' ? 'warning' : 'muted'}`}>
                {t.status.replace('_', ' ')}
              </span>
            </div>
          ))}
        {inProgress === 0 && completedTasks === totalTasks && (
          <div className="empty">All tasks completed. Nice work!</div>
        )}
      </div>

      <div className="card" style={{ borderColor: 'var(--accent)', background: 'var(--accent-dim)' }}>
        <div className="card-title" style={{ marginBottom: 6 }}>Anti-Cheat Compliant</div>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          This tool never injects into the game process, never reads or writes game memory, and never
          intercepts input. All settings are applied by you via in-game menus or config files.
          Overlay (when added in Tauri build) is purely visual reference.
        </p>
      </div>
    </div>
  );
}
