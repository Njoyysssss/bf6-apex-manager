import { useState } from 'react';
import type { AppStore } from '../store';
import type { Keybind } from '../types';

export function Keybinds({ store }: { store: AppStore }) {
  const { activeProfile, updateKeybind } = store;
  const [filter, setFilter] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<Partial<Keybind>>({});

  if (!activeProfile) return <div className="empty">No active profile</div>;

  const categories = [...new Set(activeProfile.keybinds.map((k) => k.category))];
  const filtered = activeProfile.keybinds.filter(
    (k) =>
      k.action.toLowerCase().includes(filter.toLowerCase()) ||
      k.category.toLowerCase().includes(filter.toLowerCase())
  );

  const startEdit = (k: Keybind) => {
    setEditingId(k.id);
    setEditValue({ keyboard: k.keyboard, mouse: k.mouse, controller: k.controller });
  };

  const saveEdit = (k: Keybind) => {
    updateKeybind({ ...k, ...editValue });
    setEditingId(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <input
          className="input"
          style={{ maxWidth: 320 }}
          placeholder="Search actions..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <div className="flex gap-2">
          <span className="badge badge-muted">{activeProfile.keybinds.length} actions</span>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Action</th>
              <th>Category</th>
              <th>Keyboard</th>
              <th>Mouse</th>
              <th>Controller</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((k) => (
              <tr key={k.id}>
                <td style={{ fontWeight: 500 }}>{k.action}</td>
                <td><span className="badge badge-muted">{k.category}</span></td>
                {editingId === k.id ? (
                  <>
                    <td>
                      <input
                        className="input"
                        style={{ padding: '0.3rem 0.5rem' }}
                        value={editValue.keyboard ?? ''}
                        onChange={(e) => setEditValue({ ...editValue, keyboard: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        className="input"
                        style={{ padding: '0.3rem 0.5rem' }}
                        value={editValue.mouse ?? ''}
                        onChange={(e) => setEditValue({ ...editValue, mouse: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        className="input"
                        style={{ padding: '0.3rem 0.5rem' }}
                        value={editValue.controller ?? ''}
                        onChange={(e) => setEditValue({ ...editValue, controller: e.target.value })}
                      />
                    </td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => saveEdit(k)}>Save</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>✕</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={{ fontFamily: 'var(--mono)' }}>{k.keyboard || '—'}</td>
                    <td style={{ fontFamily: 'var(--mono)' }}>{k.mouse || '—'}</td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{k.controller || '—'}</td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => startEdit(k)}>Edit</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="empty">No matching actions</div>}
      </div>

      <div className="card">
        <div className="card-title" style={{ marginBottom: 8 }}>Categories</div>
        <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
          {categories.map((c) => (
            <button
              key={c}
              className="btn btn-secondary btn-sm"
              onClick={() => setFilter(c)}
            >
              {c}
            </button>
          ))}
          <button className="btn btn-ghost btn-sm" onClick={() => setFilter('')}>Clear</button>
        </div>
      </div>
    </div>
  );
}
