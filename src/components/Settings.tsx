import type { AppStore } from '../store';

export function Settings({ store }: { store: AppStore }) {
  const { activeProfile, updateProfile } = store;

  return (
    <div className="flex flex-col gap-4" style={{ maxWidth: 640 }}>
      <div className="card">
        <div className="card-title" style={{ marginBottom: 12 }}>Active Profile Settings</div>
        {activeProfile ? (
          <>
            <div className="form-row">
              <label className="label">Profile Name</label>
              <input
                className="input"
                value={activeProfile.name}
                onChange={(e) =>
                  updateProfile((p) => ({ ...p, name: e.target.value }), 'Renamed profile')
                }
              />
            </div>
            <div className="form-row">
              <label className="label">Game Version Tag</label>
              <input
                className="input"
                value={activeProfile.gameVersion}
                onChange={(e) =>
                  updateProfile((p) => ({ ...p, gameVersion: e.target.value }), 'Updated game version tag')
                }
              />
            </div>
            <div className="form-row">
              <label className="label">Notes</label>
              <textarea
                className="textarea"
                value={activeProfile.notes}
                onChange={(e) =>
                  updateProfile((p) => ({ ...p, notes: e.target.value }), 'Updated notes')
                }
              />
            </div>
          </>
        ) : (
          <div className="empty">No active profile</div>
        )}
      </div>

      <div className="card">
        <div className="card-title" style={{ marginBottom: 12 }}>Application</div>
        <div className="form-row">
          <label className="label">Theme</label>
          <select className="select" disabled>
            <option>Dark (Battlefield)</option>
          </select>
          <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>More themes coming in future updates</span>
        </div>
        <div className="form-row">
          <label className="label">Overlay Mode</label>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Full overlay support requires the Tauri desktop build. This web version runs as a
            standalone app in the browser / desktop window.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-title" style={{ marginBottom: 12 }}>Privacy & Compliance</div>
        <ul style={{ fontSize: 13, color: 'var(--text-muted)', paddingLeft: 18, lineHeight: 1.7 }}>
          <li>All data stored locally in your browser (localStorage).</li>
          <li>No telemetry is sent by default.</li>
          <li>No process injection, memory reading, or input interception.</li>
          <li>Export/import is plain JSON you control.</li>
          <li>Optional cloud sync (future) will be end-to-end encrypted and opt-in only.</li>
        </ul>
      </div>

      <div className="card">
        <div className="card-title" style={{ marginBottom: 8 }}>About</div>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          <strong>BF6 Apex Manager</strong> v0.1.0 — Companion tool for Battlefield 6.
          Built for players who want clean loadout management, precise sensitivity curves,
          full remapping, and progress tracking without compromising anti-cheat integrity.
        </p>
      </div>
    </div>
  );
}
