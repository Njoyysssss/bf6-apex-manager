import { useState } from 'react';
import type { AppStore } from '../store';
import type { MetaApi } from '../meta';
import { VehiclePresets } from './VehiclePresets';
import {
  VEHICLE_BUILDS,
  VEHICLE_SETTINGS,
  VEHICLE_KEYBINDS,
  type VehicleBuild,
} from '../vehiclesDatabase';

type Tab = 'builds' | 'settings' | 'presets' | 'keybinds';

export function Vehicles({ store, meta }: { store: AppStore; meta: MetaApi }) {
  const [tab, setTab] = useState<Tab>('builds');
  const [selected, setSelected] = useState<VehicleBuild | null>(VEHICLE_BUILDS[0]);
  const [kbFilter, setKbFilter] = useState<'All' | 'Ground' | 'Aircraft (Jet)' | 'Helicopter' | 'Shared'>('All');

  const filteredBinds = VEHICLE_KEYBINDS.filter(
    (k) => kbFilter === 'All' || k.category === kbFilter
  );

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>Vehicles — Builds, Settings & Keybinds</h2>
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Meta vehicle loadouts (bftactics) + recommended control settings and keybinds for jets, helis & ground
        </p>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'builds' ? 'active' : ''}`} onClick={() => setTab('builds')}>
          Vehicle Builds
        </button>
        <button className={`tab ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>
          Best Settings
        </button>
        <button className={`tab ${tab === 'presets' ? 'active' : ''}`} onClick={() => setTab('presets')}>
          Tuning Presets
        </button>
        <button className={`tab ${tab === 'keybinds' ? 'active' : ''}`} onClick={() => setTab('keybinds')}>
          Keybinds
        </button>
      </div>

      {tab === 'builds' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card" style={{ padding: 0, maxHeight: '65vh', overflowY: 'auto' }}>
            <table className="table">
              <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-panel)', zIndex: 1 }}>
                <tr>
                  <th>Vehicle</th>
                  <th>Type</th>
                  <th>Tier</th>
                </tr>
              </thead>
              <tbody>
                {VEHICLE_BUILDS.map((v) => (
                  <tr
                    key={v.name}
                    onClick={() => setSelected(v)}
                    style={{
                      cursor: 'pointer',
                      background: selected?.name === v.name ? 'var(--accent-dim)' : undefined,
                    }}
                  >
                    <td style={{ fontWeight: 500 }}>{v.name}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{v.category}</td>
                    <td>
                      <span className="badge badge-success">{meta.vehicleTier(v.name, v.tier)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            {selected ? (
              <>
                <div className="card-header">
                  <div>
                    <strong style={{ fontSize: 16 }}>{selected.name}</strong>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {selected.variants} · Ideal: {selected.idealClass}
                    </div>
                  </div>
                  <span className="badge badge-success">Tier {meta.vehicleTier(selected.name, selected.tier)}</span>
                </div>

                <div className="card-title" style={{ marginBottom: 10 }}>Loadout Slots</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
                  {Object.entries(selected.slots).map(([slot, val]) => (
                    <div
                      key={slot}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '6px 10px',
                        background: 'var(--bg-elevated)',
                        borderRadius: 4,
                        border: '1px solid var(--border)',
                      }}
                    >
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        {slot}
                      </span>
                      <span style={{ fontWeight: 500, fontSize: 13 }}>{val}</span>
                    </div>
                  ))}
                </div>

                <div className="card-title" style={{ marginBottom: 8 }}>Pro Tips</div>
                <ul style={{ paddingLeft: 18, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  {selected.tips.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="empty">Select a vehicle</div>
            )}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="flex flex-col gap-4">
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>
              Recommended Vehicle / Aircraft Settings
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
              These values are the common competitive starting points. Tune slightly to your mouse DPI and preference.
            </p>
            <table className="table">
              <thead>
                <tr>
                  <th>Setting</th>
                  <th>Recommended</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {VEHICLE_SETTINGS.map((s) => (
                  <tr key={s.name}>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td style={{ fontFamily: 'var(--mono)', color: 'var(--accent)' }}>{s.value}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card" style={{ borderColor: 'var(--accent)' }}>
            <div className="card-title" style={{ marginBottom: 8 }}>Quick guidance</div>
            <ul style={{ paddingLeft: 18, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.7 }}>
              <li>
                <strong>Jets:</strong> Aircraft sensitivity ~40. Many pilots bind Pitch Up to Space for continuous pull / V-tapping.
              </li>
              <li>
                <strong>Helicopters:</strong> Sensitivity 40–50, Control Assists <strong>Off</strong>. Mouse for pitch/roll is preferred by top pilots.
              </li>
              <li>
                <strong>Ground:</strong> Vehicle mouse aim 40–50. Keep boost on a comfortable key (Shift).
              </li>
              <li>
                <strong>Exit vehicle:</strong> Rebind to an awkward key (e.g. <code>\</code> or <code>Y</code>) so you never accidentally bail mid-fight.
              </li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'presets' && <VehiclePresets store={store} />}

      {tab === 'keybinds' && (
        <div className="flex flex-col gap-4">
          <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
            {(['All', 'Shared', 'Ground', 'Aircraft (Jet)', 'Helicopter'] as const).map((f) => (
              <button
                key={f}
                className={`btn btn-sm ${kbFilter === f ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setKbFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="card" style={{ padding: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Category</th>
                  <th>Keyboard</th>
                  <th>Controller</th>
                  <th>Competitive tip</th>
                </tr>
              </thead>
              <tbody>
                {filteredBinds.map((k, i) => (
                  <tr key={`${k.action}-${k.category}-${i}`}>
                    <td style={{ fontWeight: 500 }}>{k.action}</td>
                    <td>
                      <span className="badge badge-muted">{k.category}</span>
                    </td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>{k.keyboard}</td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{k.controller}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 280 }}>
                      {k.competitiveNote || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
