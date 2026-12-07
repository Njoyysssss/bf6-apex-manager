import { useState, useRef } from 'react';
import type { AppStore } from '../store';
import { IconDownload, IconUpload, IconPlus } from './Icons';

export function Profiles({ store }: { store: AppStore }) {
  const {
    state,
    activeProfile,
    createProfile,
    setActiveProfile,
    deleteProfile,
    rollbackToVersion,
    exportProfile,
    importProfile,
  } = store;

  const [newName, setNewName] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importProfile(reader.result as string);
      if (!ok) alert('Invalid profile file');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>Profiles</h2>
        <div className="flex gap-2">
          <button className="btn btn-secondary" onClick={() => exportProfile()}>
            <IconDownload /> Export Active
          </button>
          <button className="btn btn-secondary" onClick={() => fileRef.current?.click()}>
            <IconUpload /> Import
          </button>
          <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <IconPlus /> New Profile
          </button>
        </div>
      </div>

      {showCreate && (
        <div className="card" style={{ borderColor: 'var(--accent)' }}>
          <div className="form-row">
            <label className="label">Profile Name</label>
            <input
              className="input"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Competitive Main"
              autoFocus
            />
          </div>
          <div className="flex gap-2">
            <button
              className="btn btn-primary"
              onClick={() => {
                if (newName.trim()) {
                  createProfile(newName.trim());
                  setNewName('');
                  setShowCreate(false);
                }
              }}
            >
              Create
            </button>
            <button className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="class-grid">
        {state.profiles.map((p) => (
          <div
            key={p.id}
            className="class-card"
            style={{ borderColor: p.isActive ? 'var(--accent)' : undefined }}
          >
            <div className="class-card-header">
              <div>
                <strong>{p.name}</strong>
                {p.isActive && <span className="badge badge-success" style={{ marginLeft: 8 }}>Active</span>}
              </div>
              <div className="flex gap-1">
                {!p.isActive && (
                  <button className="btn btn-primary btn-sm" onClick={() => setActiveProfile(p.id)}>
                    Activate
                  </button>
                )}
                {state.profiles.length > 1 && (
                  <button className="btn btn-danger btn-sm" onClick={() => deleteProfile(p.id)}>
                    Delete
                  </button>
                )}
              </div>
            </div>
            <div className="class-card-body">
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Created {new Date(p.createdAt).toLocaleDateString()} · Updated {new Date(p.updatedAt).toLocaleString()}
              </div>
              <div style={{ fontSize: 12, marginTop: 4 }}>
                {p.classes.length} classes · {p.tasks.filter((t) => t.status === 'completed').length}/{p.tasks.length} tasks · v{p.versions[p.versions.length - 1]?.version ?? 1}
              </div>
            </div>
          </div>
        ))}
      </div>

      {activeProfile && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">Version History — {activeProfile.name}</div>
          </div>
          <div className="flex flex-col gap-1">
            {[...activeProfile.versions].reverse().map((v) => (
              <div key={v.id} className="version-item">
                <div>
                  <div style={{ fontWeight: 500 }}>
                    v{v.version}{' '}
                    <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 12 }}>
                      {v.changeSummary}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                    {new Date(v.createdAt).toLocaleString()}
                  </div>
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    if (confirm(`Rollback to version ${v.version}? Current state will be saved as a new version.`)) {
                      rollbackToVersion(v.id);
                    }
                  }}
                >
                  Rollback
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
