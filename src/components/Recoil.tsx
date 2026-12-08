import { useMemo, useState } from 'react';
import type { AppStore } from '../store';
import type { RecoilParams, RecoilPattern } from '../types';
import { WEAPONS_DATABASE } from '../weaponsDatabase';
import {
  DEFAULT_RECOIL,
  compensation,
  generateRecoil,
  parseCustomPoints,
  recoilStats,
  type RecoilPoint,
} from '../recoil';
import { XYChart, type ChartSeries } from './charts';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}

function Slider({ label, value, min, max, step, onChange }: SliderProps) {
  return (
    <div className="form-row" style={{ marginBottom: 10 }}>
      <label className="label" style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>{label}</span>
        <span style={{ fontFamily: 'var(--mono)', color: 'var(--accent)' }}>{value}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ width: '100%', accentColor: 'var(--accent)' }}
      />
    </div>
  );
}

const WEAPON_NAMES = WEAPONS_DATABASE.map((w) => w.name).sort((a, b) => a.localeCompare(b));

function pointsFor(p: RecoilPattern): RecoilPoint[] {
  if (p.useCustom) {
    const pts = parseCustomPoints(p.customText, p.params.rpm);
    if (pts.length > 1) return pts;
  }
  return generateRecoil(p.params);
}

export function Recoil({ store }: { store: AppStore }) {
  const { activeProfile, saveRecoilPattern, deleteRecoilPattern } = store;
  const patterns = activeProfile?.recoilPatterns ?? [];

  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [name, setName] = useState('New pattern');
  const [weapon, setWeapon] = useState(WEAPON_NAMES[0] ?? '');
  const [params, setParams] = useState<RecoilParams>(DEFAULT_RECOIL);
  const [useCustom, setUseCustom] = useState(false);
  const [customText, setCustomText] = useState('');
  const [notes, setNotes] = useState('');
  const [compareId, setCompareId] = useState('');
  const [showComp, setShowComp] = useState(true);
  const [copied, setCopied] = useState(false);

  const set = <K extends keyof RecoilParams>(k: K, v: RecoilParams[K]) =>
    setParams((p) => ({ ...p, [k]: v }));

  const points = useMemo(() => {
    if (useCustom) {
      const pts = parseCustomPoints(customText, params.rpm);
      if (pts.length > 1) return pts;
    }
    return generateRecoil(params);
  }, [params, useCustom, customText]);

  const customInvalid = useCustom && parseCustomPoints(customText, params.rpm).length <= 1;
  const stats = useMemo(() => recoilStats(points), [points]);
  const comp = useMemo(() => compensation(points), [points]);

  const comparePattern = patterns.find((p) => p.id === compareId);
  const comparePoints = useMemo(() => (comparePattern ? pointsFor(comparePattern) : null), [comparePattern]);

  const pathSeries: ChartSeries[] = [
    { name: 'Recoil path', color: 'var(--accent)', points, dots: true, numbered: true },
  ];
  if (showComp) {
    pathSeries.push({
      name: 'Counter-pull',
      color: 'var(--info)',
      dashed: true,
      points: points.map((p) => ({ x: -p.x, y: -p.y })),
    });
  }
  if (comparePoints && comparePattern) {
    pathSeries.push({ name: comparePattern.name, color: 'var(--warning)', points: comparePoints, dots: true });
  }

  const climbSeries: ChartSeries[] = [
    { name: 'This pattern', color: 'var(--accent)', points: points.map((p) => ({ x: p.t, y: p.y })) },
  ];
  const driftSeries: ChartSeries[] = [
    { name: 'This pattern', color: 'var(--accent)', points: points.map((p) => ({ x: p.t, y: p.x })) },
  ];
  if (comparePoints && comparePattern) {
    climbSeries.push({ name: comparePattern.name, color: 'var(--warning)', points: comparePoints.map((p) => ({ x: p.t, y: p.y })) });
    driftSeries.push({ name: comparePattern.name, color: 'var(--warning)', points: comparePoints.map((p) => ({ x: p.t, y: p.x })) });
  }

  const load = (p: RecoilPattern) => {
    setLoadedId(p.id);
    setName(p.name);
    setWeapon(p.weapon);
    setParams(p.params);
    setUseCustom(p.useCustom);
    setCustomText(p.customText);
    setNotes(p.notes);
  };

  const save = (asNew: boolean) => {
    const id = !asNew && loadedId ? loadedId : crypto.randomUUID();
    const pattern: RecoilPattern = {
      id,
      name: name.trim() || 'Untitled pattern',
      weapon,
      params,
      customText,
      useCustom,
      notes,
      updatedAt: Date.now(),
    };
    saveRecoilPattern(pattern);
    setLoadedId(id);
  };

  const copyCsv = async () => {
    const lines = ['shot,time_s,x,y,counter_dx,counter_dy'];
    points.forEach((p, i) => {
      const c = i > 0 ? comp[i - 1] : null;
      lines.push(
        [p.shot, p.t.toFixed(3), p.x.toFixed(3), p.y.toFixed(3), c ? c.dx.toFixed(3) : '', c ? c.dy.toFixed(3) : ''].join(',')
      );
    });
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
    <div className="flex flex-col gap-4">
      <div>
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>Recoil Charts</h2>
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Model a spray pattern or paste values you measured in the training range. Units are whatever you measure in;
          this tool ships no official BF6 recoil data.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="flex flex-col gap-4">
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>Pattern</div>
            <div className="form-row">
              <label className="label">Name</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="form-row">
              <label className="label">Weapon</label>
              <select className="select" value={weapon} onChange={(e) => setWeapon(e.target.value)}>
                {WEAPON_NAMES.map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
            </div>

            <Slider label="Fire rate (RPM)" value={params.rpm} min={100} max={1200} step={10} onChange={(v) => set('rpm', v)} />
            <Slider label="Magazine size" value={params.magSize} min={5} max={100} step={1} onChange={(v) => set('magSize', v)} />
            <Slider label="Vertical kick per shot" value={params.verticalPerShot} min={0} max={5} step={0.05} onChange={(v) => set('verticalPerShot', v)} />
            <Slider label="Kick ramp across mag" value={params.verticalRamp} min={-1} max={2} step={0.05} onChange={(v) => set('verticalRamp', v)} />
            <Slider label="Horizontal drift per shot" value={params.horizontalDrift} min={-0.5} max={0.5} step={0.01} onChange={(v) => set('horizontalDrift', v)} />
            <Slider label="Sway amplitude" value={params.swingAmp} min={0} max={3} step={0.05} onChange={(v) => set('swingAmp', v)} />
            <Slider label="Sway period (shots)" value={params.swingPeriod} min={2} max={40} step={1} onChange={(v) => set('swingPeriod', v)} />
            <Slider label="Random jitter" value={params.randomness} min={0} max={2} step={0.05} onChange={(v) => set('randomness', v)} />
            <Slider label="Jitter seed" value={params.seed} min={1} max={99} step={1} onChange={(v) => set('seed', v)} />

            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, margin: '10px 0' }}>
              <input type="checkbox" checked={useCustom} onChange={(e) => setUseCustom(e.target.checked)} style={{ accentColor: 'var(--accent)' }} />
              Use measured points instead of the model
            </label>
            {useCustom && (
              <div className="form-row">
                <label className="label">Measured positions, one shot per line (x,y)</label>
                <textarea
                  className="textarea"
                  style={{ fontFamily: 'var(--mono)', minHeight: 120 }}
                  placeholder={'0.1,1.0\n0.3,2.1\n-0.2,3.3'}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                />
                {customInvalid && (
                  <span style={{ fontSize: 12, color: 'var(--warning)' }}>
                    No valid points yet, so the chart is showing the model.
                  </span>
                )}
              </div>
            )}
            <div className="form-row">
              <label className="label">Notes</label>
              <textarea className="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-sm" onClick={() => save(false)}>
                {loadedId ? 'Save changes' : 'Save pattern'}
              </button>
              {loadedId && (
                <button className="btn btn-secondary btn-sm" onClick={() => save(true)}>Save as new</button>
              )}
              <button className="btn btn-secondary btn-sm" onClick={() => void copyCsv()}>
                {copied ? 'Copied' : 'Copy CSV'}
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setLoadedId(null);
                  setName('New pattern');
                  setParams(DEFAULT_RECOIL);
                  setUseCustom(false);
                  setCustomText('');
                  setNotes('');
                }}
              >
                Reset
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: 10 }}>Saved patterns ({patterns.length})</div>
            {patterns.length === 0 && <div className="empty" style={{ padding: '1rem' }}>Nothing saved yet</div>}
            {patterns.map((p) => (
              <div key={p.id} className="version-item">
                <div>
                  <div style={{ fontWeight: 500 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {p.weapon} · {p.useCustom ? 'measured' : 'modelled'}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="btn btn-secondary btn-sm" onClick={() => load(p)}>Load</button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      if (window.confirm(`Delete "${p.name}"?`)) {
                        deleteRecoilPattern(p.id);
                        if (loadedId === p.id) setLoadedId(null);
                        if (compareId === p.id) setCompareId('');
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="stat-grid">
            <div className="stat-card"><div className="stat-label">Total climb</div><div className="stat-value">{stats.totalClimb.toFixed(1)}</div></div>
            <div className="stat-card"><div className="stat-label">Climb / sec</div><div className="stat-value">{stats.climbPerSecond.toFixed(1)}</div></div>
            <div className="stat-card"><div className="stat-label">Mag dump</div><div className="stat-value">{stats.duration.toFixed(2)}s</div></div>
            <div className="stat-card"><div className="stat-label">Lateral range</div><div className="stat-value">{stats.lateralRange.toFixed(1)}</div></div>
            <div className="stat-card"><div className="stat-label">End drift</div><div className="stat-value">{stats.finalDrift.toFixed(1)}</div></div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">Spray path</div>
              <div className="flex gap-2 items-center">
                <label style={{ fontSize: 12, display: 'flex', gap: 6, alignItems: 'center' }}>
                  <input type="checkbox" checked={showComp} onChange={(e) => setShowComp(e.target.checked)} style={{ accentColor: 'var(--accent)' }} />
                  Counter-pull
                </label>
                <select className="select" style={{ maxWidth: 170 }} value={compareId} onChange={(e) => setCompareId(e.target.value)}>
                  <option value="">Compare with…</option>
                  {patterns.filter((p) => p.id !== loadedId).map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <XYChart series={pathSeries} xLabel="Horizontal" yLabel="Vertical climb" height={320} equalAspect />
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: 8 }}>Vertical climb over time</div>
            <XYChart series={climbSeries} xLabel="Seconds" yLabel="Climb" height={200} />
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: 8 }}>Horizontal offset over time</div>
            <XYChart series={driftSeries} xLabel="Seconds" yLabel="Offset" height={200} />
          </div>

          <div className="card" style={{ padding: 0 }}>
            <div className="card-title" style={{ padding: '12px 16px 0' }}>Counter-pull per shot</div>
            <div style={{ maxHeight: 260, overflowY: 'auto' }}>
              <table className="table">
                <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-panel)' }}>
                  <tr><th>Shot</th><th>Pull x</th><th>Pull y</th><th>Total x</th><th>Total y</th></tr>
                </thead>
                <tbody>
                  {comp.map((r) => (
                    <tr key={r.shot} style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>
                      <td>{r.shot}</td>
                      <td>{r.dx.toFixed(2)}</td>
                      <td>{r.dy.toFixed(2)}</td>
                      <td>{r.cumX.toFixed(2)}</td>
                      <td>{r.cumY.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
