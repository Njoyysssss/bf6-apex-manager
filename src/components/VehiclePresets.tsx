import { useState } from 'react';
import type { AppStore } from '../store';
import type { VehiclePreset, VehicleType } from '../types';
import { PRESET_FIELDS, STARTER_PRESETS, VEHICLE_TYPES, defaultValues } from '../vehiclePresets';

export function VehiclePresets({ store }: { store: AppStore }) {
  const { activeProfile, saveVehiclePreset, deleteVehiclePreset, setVehiclePresetInUse } = store;
  const presets = activeProfile?.vehiclePresets ?? [];
  const [typeFilter, setTypeFilter] = useState<VehicleType | 'All'>('All');
  const [draft, setDraft] = useState<VehiclePreset | null>(null);
  const [copied, setCopied] = useState(false);

  const shown = presets.filter((p) => typeFilter === 'All' || p.vehicleType === typeFilter);

  const create = (type: VehicleType) => {
    setDraft({
      id: crypto.randomUUID(),
      name: `${type} preset ${presets.filter((p) => p.vehicleType === type).length + 1}`,
      vehicleType: type,
      values: defaultValues(type),
      notes: '',
      inUse: !presets.some((p) => p.vehicleType === type && p.inUse),
      updatedAt: Date.now(),
    });
  };

  const addStarter = (i: number) => {
    const s = STARTER_PRESETS[i];
    saveVehiclePreset({
      id: crypto.randomUUID(),
      name: s.name,
      vehicleType: s.vehicleType,
      values: { ...s.values },
      notes: s.notes,
      inUse: !presets.some((p) => p.vehicleType === s.vehicleType && p.inUse),
      updatedAt: Date.now(),
    });
  };

  const duplicate = (p: VehiclePreset) =>
    setDraft({ ...p, id: crypto.randomUUID(), name: `${p.name} copy`, values: { ...p.values }, inUse: false, updatedAt: Date.now() });

  const copyText = async (p: VehiclePreset) => {
    const lines = [`${p.name} (${p.vehicleType})`];
    for (const f of PRESET_FIELDS[p.vehicleType]) lines.push(`${f.label}: ${p.values[f.key] || '—'}`);
    if (p.notes) lines.push(`Notes: ${p.notes}`);
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  if (!activeProfile) return <div className="empty">No active profile</div>;

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <div className="flex flex-col gap-4">
        <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
          {(['All', ...VEHICLE_TYPES] as const).map((t) => (
            <button key={t} className={`btn btn-sm ${typeFilter === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTypeFilter(t)}>
              {t}
            </button>
          ))}
        </div>

        <div className="card">
          <div className="card-title" style={{ marginBottom: 10 }}>My presets ({presets.length})</div>
          {shown.length === 0 && <div className="empty" style={{ padding: '1rem' }}>No presets here yet</div>}
          {shown.map((p) => (
            <div key={p.id} className="version-item">
              <div>
                <div style={{ fontWeight: 500 }}>
                  {p.name} {p.inUse && <span className="badge badge-success" style={{ marginLeft: 6 }}>In use</span>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.vehicleType}</div>
              </div>
              <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => setDraft({ ...p, values: { ...p.values } })}>Edit</button>
                {!p.inUse && <button className="btn btn-secondary btn-sm" onClick={() => setVehiclePresetInUse(p.id)}>Use</button>}
                <button className="btn btn-secondary btn-sm" onClick={() => duplicate(p)}>Duplicate</button>
                <button className="btn btn-danger btn-sm" onClick={() => window.confirm(`Delete "${p.name}"?`) && deleteVehiclePreset(p.id)}>Delete</button>
              </div>
            </div>
          ))}
          <div className="flex gap-2" style={{ marginTop: 12, flexWrap: 'wrap' }}>
            {VEHICLE_TYPES.map((t) => (
              <button key={t} className="btn btn-primary btn-sm" onClick={() => create(t)}>+ {t}</button>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title" style={{ marginBottom: 6 }}>Starter presets</div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
            Based on the values on the Best Settings tab. Add one, then tune it.
          </p>
          {STARTER_PRESETS.map((s, i) => (
            <div key={s.name} className="version-item">
              <div>
                <div style={{ fontWeight: 500 }}>{s.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.notes}</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => addStarter(i)}>Add</button>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        {!draft ? (
          <div className="empty">Select a preset to edit, or create a new one.</div>
        ) : (
          <>
            <div className="card-header">
              <div className="card-title">{draft.vehicleType} preset</div>
              <span className="badge badge-muted">{presets.some((p) => p.id === draft.id) ? 'Saved' : 'Unsaved'}</span>
            </div>
            <div className="form-row">
              <label className="label">Name</label>
              <input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </div>
            {PRESET_FIELDS[draft.vehicleType].map((f) => (
              <div className="form-row" key={f.key}>
                <label className="label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{f.label}</span>
                  {f.kind === 'range' && <span style={{ fontFamily: 'var(--mono)', color: 'var(--accent)' }}>{draft.values[f.key]}</span>}
                </label>
                {f.kind === 'range' && (
                  <input
                    type="range"
                    min={f.min}
                    max={f.max}
                    value={draft.values[f.key] ?? '50'}
                    onChange={(e) => setDraft({ ...draft, values: { ...draft.values, [f.key]: e.target.value } })}
                    style={{ width: '100%', accentColor: 'var(--accent)' }}
                  />
                )}
                {f.kind === 'select' && (
                  <select
                    className="select"
                    value={draft.values[f.key] ?? ''}
                    onChange={(e) => setDraft({ ...draft, values: { ...draft.values, [f.key]: e.target.value } })}
                  >
                    {f.options?.map((o) => <option key={o}>{o}</option>)}
                  </select>
                )}
                {f.kind === 'text' && (
                  <input
                    className="input"
                    value={draft.values[f.key] ?? ''}
                    onChange={(e) => setDraft({ ...draft, values: { ...draft.values, [f.key]: e.target.value } })}
                  />
                )}
              </div>
            ))}
            <div className="form-row">
              <label className="label">Notes</label>
              <textarea className="textarea" value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
            </div>
            <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  saveVehiclePreset({ ...draft, name: draft.name.trim() || 'Untitled preset', updatedAt: Date.now() });
                  setDraft(null);
                }}
              >
                Save preset
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => void copyText(draft)}>{copied ? 'Copied' : 'Copy as text'}</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setDraft(null)}>Cancel</button>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 12 }}>
              Presets are a reference for you to enter in the game's settings. The tool never changes game files.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
