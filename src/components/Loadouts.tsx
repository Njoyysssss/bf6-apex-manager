import { useState, useEffect } from 'react';
import type { AppStore } from '../store';
import type { Loadout } from '../types';
import { IconPlus } from './Icons';

export function Loadouts({ store }: { store: AppStore }) {
  const { activeProfile, updateLoadout, addLoadout } = store;
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Loadout | null>(null);

  useEffect(() => {
    if (activeProfile && !selectedClassId && activeProfile.classes[0]) {
      setSelectedClassId(activeProfile.classes[0].id);
    }
  }, [activeProfile, selectedClassId]);

  if (!activeProfile) return <div className="empty">No active profile</div>;

  const selectedClass = activeProfile.classes.find((c) => c.id === selectedClassId) ?? activeProfile.classes[0];

  const startEdit = (l: Loadout) => setEditing({ ...l });
  const saveEdit = () => {
    if (editing && selectedClass) {
      updateLoadout(selectedClass.id, editing);
      setEditing(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="tabs">
        {activeProfile.classes.map((c) => (
          <button
            key={c.id}
            className={`tab ${selectedClass?.id === c.id ? 'active' : ''}`}
            onClick={() => { setSelectedClassId(c.id); setEditing(null); }}
          >
            {c.name}
          </button>
        ))}
      </div>

      {selectedClass && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 600 }}>{selectedClass.name}</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{selectedClass.role}</p>
            </div>
            <button className="btn btn-primary" onClick={() => addLoadout(selectedClass.id)}>
              <IconPlus /> Add Loadout
            </button>
          </div>

          <div className="class-grid">
            {selectedClass.loadouts.map((l) => (
              <div key={l.id} className="class-card">
                <div className="class-card-header">
                  <strong>{l.name}</strong>
                  <button className="btn btn-ghost btn-sm" onClick={() => startEdit(l)}>Edit</button>
                </div>
                <div className="class-card-body">
                  <div className="form-row">
                    <span className="label">Primary</span>
                    <div>{l.primary || '—'}</div>
                  </div>
                  <div className="form-row">
                    <span className="label">Secondary</span>
                    <div>{l.secondary || '—'}</div>
                  </div>
                  <div className="form-row">
                    <span className="label">Gadgets</span>
                    <div>{l.gadgets.length ? l.gadgets.join(', ') : '—'}</div>
                  </div>
                  <div className="form-row">
                    <span className="label">Specializations</span>
                    <div>{l.specializations.length ? l.specializations.join(', ') : '—'}</div>
                  </div>
                  {l.notes && (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8, fontStyle: 'italic' }}>
                      {l.notes}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {editing && (
            <div className="card" style={{ marginTop: 8, borderColor: 'var(--accent)' }}>
              <div className="card-header">
                <div className="card-title">Editing: {editing.name}</div>
                <div className="flex gap-2">
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditing(null)}>Cancel</button>
                  <button className="btn btn-primary btn-sm" onClick={saveEdit}>Save</button>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-row">
                  <label className="label">Loadout Name</label>
                  <input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </div>
                <div className="form-row">
                  <label className="label">Primary Weapon</label>
                  <input className="input" value={editing.primary} onChange={(e) => setEditing({ ...editing, primary: e.target.value })} placeholder="e.g. M5A3" />
                </div>
                <div className="form-row">
                  <label className="label">Secondary</label>
                  <input className="input" value={editing.secondary} onChange={(e) => setEditing({ ...editing, secondary: e.target.value })} />
                </div>
                <div className="form-row">
                  <label className="label">Gadgets (comma separated)</label>
                  <input
                    className="input"
                    value={editing.gadgets.join(', ')}
                    onChange={(e) => setEditing({ ...editing, gadgets: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                  />
                </div>
                <div className="form-row">
                  <label className="label">Specializations (comma separated)</label>
                  <input
                    className="input"
                    value={editing.specializations.join(', ')}
                    onChange={(e) => setEditing({ ...editing, specializations: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                  />
                </div>
                <div className="form-row" style={{ gridColumn: '1 / -1' }}>
                  <label className="label">Notes</label>
                  <textarea className="textarea" value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
