import { useMemo, useState } from 'react';
import type { AppStore } from '../store';
import type { CurvePoint, Profile } from '../types';
import { XYChart, type ChartSeries } from './charts';

type CurveKey = string;

function curveOf(p: Profile, key: CurveKey): CurvePoint[] {
  if (key === 'hip') return p.sensitivity.hipCurve;
  if (key === 'ads') return p.sensitivity.adsCurve;
  return p.sensitivity.scopedCurves[key] ?? [];
}

function Differ({ a, b }: { a: string; b: string }) {
  const same = a === b;
  return (
    <>
      <td style={{ background: same ? undefined : 'var(--accent-dim)' }}>{a || '—'}</td>
      <td style={{ background: same ? undefined : 'var(--accent-dim)' }}>{b || '—'}</td>
    </>
  );
}

export function Compare({ store }: { store: AppStore }) {
  const { state } = store;
  const profiles = state.profiles;
  const [aId, setAId] = useState(state.activeProfileId ?? profiles[0]?.id ?? '');
  const [bId, setBId] = useState(() => profiles.find((p) => p.id !== (state.activeProfileId ?? ''))?.id ?? '');
  const [curveKey, setCurveKey] = useState<CurveKey>('hip');
  const [diffOnly, setDiffOnly] = useState(true);

  const a = profiles.find((p) => p.id === aId);
  const b = profiles.find((p) => p.id === bId);

  const keybindRows = useMemo(() => {
    if (!a || !b) return [];
    const actions = Array.from(new Set([...a.keybinds.map((k) => k.action), ...b.keybinds.map((k) => k.action)]));
    return actions.map((action) => {
      const ka = a.keybinds.find((k) => k.action === action);
      const kb = b.keybinds.find((k) => k.action === action);
      const fmt = (k?: { keyboard: string; mouse: string; controller: string }) =>
        k ? [k.keyboard, k.mouse].filter(Boolean).join(' / ') : '';
      const ca = k2(ka);
      const cb = k2(kb);
      return { action, ka: fmt(ka), kb: fmt(kb), ca, cb, differs: fmt(ka) !== fmt(kb) || ca !== cb };
    });
  }, [a, b]);

  if (profiles.length < 2) {
    return (
      <div className="card">
        <div className="card-title" style={{ marginBottom: 8 }}>Cross-profile comparison</div>
        <div className="empty">Create a second profile in Profiles to compare two setups side by side.</div>
      </div>
    );
  }
  if (!a || !b) return <div className="empty">Pick two profiles to compare.</div>;

  const curveKeys = Array.from(new Set(['hip', 'ads', ...Object.keys(a.sensitivity.scopedCurves), ...Object.keys(b.sensitivity.scopedCurves)]));
  const series: ChartSeries[] = [
    { name: a.name, color: 'var(--accent)', points: curveOf(a, curveKey), dots: true },
    { name: b.name, color: 'var(--info)', points: curveOf(b, curveKey), dots: true, dashed: true },
  ];

  const done = (p: Profile) => p.tasks.filter((t) => t.status === 'completed').length;
  const loadoutCount = (p: Profile) => p.classes.reduce((n, c) => n + c.loadouts.length, 0);
  const rows: [string, string, string][] = [
    ['Game version tag', a.gameVersion, b.gameVersion],
    ['Global sensitivity multiplier', String(a.sensitivity.globalMultiplier), String(b.sensitivity.globalMultiplier)],
    ['Loadouts', String(loadoutCount(a)), String(loadoutCount(b))],
    ['Weapon sensitivity overrides', String(Object.keys(a.sensitivity.perWeaponOverrides).length), String(Object.keys(b.sensitivity.perWeaponOverrides).length)],
    ['Tasks completed', `${done(a)} / ${a.tasks.length}`, `${done(b)} / ${b.tasks.length}`],
    ['Recoil patterns', String(a.recoilPatterns?.length ?? 0), String(b.recoilPatterns?.length ?? 0)],
    ['Vehicle presets', String(a.vehiclePresets?.length ?? 0), String(b.vehiclePresets?.length ?? 0)],
    ['Last changed', new Date(a.updatedAt).toLocaleDateString(), new Date(b.updatedAt).toLocaleDateString()],
  ];

  const shownKeybinds = keybindRows.filter((r) => !diffOnly || r.differs);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>Compare Profiles</h2>
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Highlighted cells are where the two profiles differ.</p>
      </div>

      <div className="grid-2">
        <div className="form-row">
          <label className="label">Profile A</label>
          <select className="select" value={aId} onChange={(e) => setAId(e.target.value)}>
            {profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div className="form-row">
          <label className="label">Profile B</label>
          <select className="select" value={bId} onChange={(e) => setBId(e.target.value)}>
            {profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      {aId === bId && (
        <div className="card" style={{ borderColor: 'var(--warning)' }}>
          <span style={{ fontSize: 13 }}>Both sides are the same profile, so there is nothing to compare. Choose a different one for B.</span>
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead><tr><th>Overview</th><th>{a.name}</th><th>{b.name}</th></tr></thead>
          <tbody>
            {rows.map(([label, va, vb]) => (
              <tr key={label}>
                <td style={{ fontWeight: 500 }}>{label}</td>
                <td style={{ background: va !== vb ? 'var(--accent-dim)' : undefined }}>{va}</td>
                <td style={{ background: va !== vb ? 'var(--accent-dim)' : undefined }}>{vb}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Sensitivity curves</div>
          <div className="tabs" style={{ marginBottom: 0, border: 'none' }}>
            {curveKeys.map((k) => (
              <button key={k} className={`tab ${curveKey === k ? 'active' : ''}`} onClick={() => setCurveKey(k)}>
                {k === 'hip' ? 'Hipfire' : k === 'ads' ? 'ADS' : k}
              </button>
            ))}
          </div>
        </div>
        <XYChart series={series} xLabel="Input" yLabel="Output" xDomain={[0, 1]} yDomain={[0, 1]} height={300} />
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="card-title" style={{ padding: '12px 16px 0' }}>Loadouts by class</div>
        {a.classes.map((ca) => {
          const cb = b.classes.find((c) => c.name === ca.name);
          const names = Array.from(new Set([...ca.loadouts.map((l) => l.name), ...(cb?.loadouts.map((l) => l.name) ?? [])]));
          return (
            <div key={ca.id} style={{ marginTop: 8 }}>
              <div style={{ padding: '4px 16px', fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{ca.name}</div>
              <table className="table">
                <thead>
                  <tr><th>Loadout</th><th>{a.name} primary</th><th>{b.name} primary</th><th>{a.name} secondary</th><th>{b.name} secondary</th></tr>
                </thead>
                <tbody>
                  {names.map((n) => {
                    const la = ca.loadouts.find((l) => l.name === n);
                    const lb = cb?.loadouts.find((l) => l.name === n);
                    return (
                      <tr key={n}>
                        <td style={{ fontWeight: 500 }}>{n}</td>
                        <Differ a={la?.primary ?? ''} b={lb?.primary ?? ''} />
                        <Differ a={la?.secondary ?? ''} b={lb?.secondary ?? ''} />
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="card-header" style={{ padding: '12px 16px 0' }}>
          <div className="card-title">Keybinds</div>
          <label style={{ fontSize: 12, display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={diffOnly} onChange={(e) => setDiffOnly(e.target.checked)} style={{ accentColor: 'var(--accent)' }} />
            Differences only ({keybindRows.filter((r) => r.differs).length})
          </label>
        </div>
        <table className="table">
          <thead>
            <tr><th>Action</th><th>{a.name} (kb/mouse)</th><th>{b.name} (kb/mouse)</th><th>{a.name} (pad)</th><th>{b.name} (pad)</th></tr>
          </thead>
          <tbody>
            {shownKeybinds.map((r) => (
              <tr key={r.action}>
                <td style={{ fontWeight: 500 }}>{r.action}</td>
                <Differ a={r.ka} b={r.kb} />
                <Differ a={r.ca} b={r.cb} />
              </tr>
            ))}
            {shownKeybinds.length === 0 && (
              <tr><td colSpan={5}><div className="empty" style={{ padding: '1rem' }}>No keybind differences</div></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function k2(k?: { controller: string }): string {
  return k?.controller ?? '';
}
