import { useRef, useEffect, useState, useCallback } from 'react';
import type { AppStore } from '../store';
import type { CurvePoint, SensitivityProfile } from '../types';

type CurveKey = 'hip' | 'ads' | string;

export function Sensitivity({ store }: { store: AppStore }) {
  const { activeProfile, updateSensitivity } = store;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeCurve, setActiveCurve] = useState<CurveKey>('hip');
  const [localSens, setLocalSens] = useState<SensitivityProfile | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);

  useEffect(() => {
    if (activeProfile) setLocalSens({ ...activeProfile.sensitivity });
  }, [activeProfile?.id]);

  const getCurve = useCallback((): CurvePoint[] => {
    if (!localSens) return [];
    if (activeCurve === 'hip') return localSens.hipCurve;
    if (activeCurve === 'ads') return localSens.adsCurve;
    return localSens.scopedCurves[activeCurve] ?? [];
  }, [localSens, activeCurve]);

  const setCurve = useCallback(
    (points: CurvePoint[]) => {
      if (!localSens) return;
      const next = { ...localSens };
      if (activeCurve === 'hip') next.hipCurve = points;
      else if (activeCurve === 'ads') next.adsCurve = points;
      else next.scopedCurves = { ...next.scopedCurves, [activeCurve]: points };
      setLocalSens(next);
    },
    [localSens, activeCurve]
  );

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const pad = 30;
    const css = getComputedStyle(document.documentElement);
    const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    const cBg = v('--bg-elevated', '#1a1e26');
    const cGrid = v('--border', '#2a3140');
    const cText = v('--text-muted', '#8b93a7');
    const cAccent = v('--accent', '#e85d04');
    const cHover = v('--accent-hover', '#f48c06');

    ctx.fillStyle = cBg;
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = cGrid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
      const x = pad + ((w - pad * 2) * i) / 10;
      const y = pad + ((h - pad * 2) * i) / 10;
      ctx.beginPath();
      ctx.moveTo(x, pad);
      ctx.lineTo(x, h - pad);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(w - pad, y);
      ctx.stroke();
    }

    // Axes labels
    ctx.fillStyle = cText;
    ctx.font = '11px Inter, sans-serif';
    ctx.fillText('Input →', w / 2 - 20, h - 8);
    ctx.save();
    ctx.translate(12, h / 2 + 20);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Output →', 0, 0);
    ctx.restore();

    const points = getCurve();
    if (points.length < 2) return;

    const toCanvas = (p: CurvePoint) => ({
      x: pad + p.x * (w - pad * 2),
      y: h - pad - p.y * (h - pad * 2),
    });

    // Curve line
    ctx.strokeStyle = cAccent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    points.forEach((p, i) => {
      const c = toCanvas(p);
      if (i === 0) ctx.moveTo(c.x, c.y);
      else ctx.lineTo(c.x, c.y);
    });
    ctx.stroke();

    // Points
    points.forEach((p, i) => {
      const c = toCanvas(p);
      ctx.beginPath();
      ctx.arc(c.x, c.y, dragging === i ? 8 : 6, 0, Math.PI * 2);
      ctx.fillStyle = dragging === i ? cHover : cAccent;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  }, [getCurve, dragging]);

  useEffect(() => {
    draw();
  }, [draw, localSens, activeCurve]);

  useEffect(() => {
    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [draw]);

  const handlePointer = (e: React.PointerEvent, isDown = false) => {
    const canvas = canvasRef.current;
    if (!canvas || !localSens) return;
    const rect = canvas.getBoundingClientRect();
    const pad = 30;
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left - pad) / (rect.width - pad * 2)));
    const y = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top - pad) / (rect.height - pad * 2)));

    const points = [...getCurve()];

    if (isDown) {
      // Find nearest point
      let nearest = -1;
      let minDist = 0.05;
      points.forEach((p, i) => {
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < minDist) {
          minDist = d;
          nearest = i;
        }
      });
      if (nearest >= 0) {
        setDragging(nearest);
      } else {
        // Insert new point
        const idx = points.findIndex((p) => p.x > x);
        const newPt = { x, y };
        if (idx === -1) points.push(newPt);
        else points.splice(idx, 0, newPt);
        setCurve(points);
        setDragging(idx === -1 ? points.length - 1 : idx);
      }
    } else if (dragging !== null) {
      points[dragging] = {
        x: dragging === 0 ? 0 : dragging === points.length - 1 ? 1 : x,
        y,
      };
      // Keep sorted by x
      points.sort((a, b) => a.x - b.x);
      setCurve(points);
    }
  };

  const handleUp = () => setDragging(null);

  const save = () => {
    if (localSens) updateSensitivity(localSens);
  };

  const resetCurve = () => {
    if (!localSens) return;
    const defaults = activeCurve === 'hip'
      ? [{ x: 0, y: 0 }, { x: 0.25, y: 0.22 }, { x: 0.5, y: 0.48 }, { x: 0.75, y: 0.78 }, { x: 1, y: 1 }]
      : [{ x: 0, y: 0 }, { x: 0.3, y: 0.25 }, { x: 0.6, y: 0.55 }, { x: 1, y: 1 }];
    setCurve(defaults);
  };

  if (!activeProfile || !localSens) return <div className="empty">No active profile</div>;

  const scopeKeys = Object.keys(localSens.scopedCurves);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="tabs" style={{ marginBottom: 0, border: 'none' }}>
          <button className={`tab ${activeCurve === 'hip' ? 'active' : ''}`} onClick={() => setActiveCurve('hip')}>Hipfire</button>
          <button className={`tab ${activeCurve === 'ads' ? 'active' : ''}`} onClick={() => setActiveCurve('ads')}>ADS</button>
          {scopeKeys.map((s) => (
            <button key={s} className={`tab ${activeCurve === s ? 'active' : ''}`} onClick={() => setActiveCurve(s)}>{s}</button>
          ))}
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary btn-sm" onClick={resetCurve}>Reset Curve</button>
          <button className="btn btn-primary btn-sm" onClick={save}>Save Changes</button>
        </div>
      </div>

      <div className="grid-2">
        <div className="curve-canvas-wrap">
          <canvas
            ref={canvasRef}
            className="curve-canvas"
            onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); handlePointer(e, true); }}
            onPointerMove={(e) => dragging !== null && handlePointer(e)}
            onPointerUp={handleUp}
            onPointerLeave={handleUp}
          />
        </div>

        <div className="card">
          <div className="card-title" style={{ marginBottom: 12 }}>Curve Settings</div>
          <div className="form-row">
            <label className="label">Global Multiplier</label>
            <input
              type="number"
              className="input"
              step="0.05"
              min="0.1"
              max="3"
              value={localSens.globalMultiplier}
              onChange={(e) => setLocalSens({ ...localSens, globalMultiplier: parseFloat(e.target.value) || 1 })}
            />
          </div>
          <div className="form-row">
            <label className="label">Active Curve Points</label>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text-muted)' }}>
              {getCurve().map((p, i) => (
                <div key={i}>[{p.x.toFixed(2)}, {p.y.toFixed(2)}]</div>
              ))}
            </div>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 12 }}>
            Click on the graph to add points. Drag existing points to reshape the response curve.
            First and last points are locked to 0 and 1 on the input axis.
          </p>
          <div style={{ marginTop: 16, padding: 12, background: 'var(--bg-elevated)', borderRadius: 6, fontSize: 12 }}>
            <strong>How to apply:</strong> Copy the point values into the game’s advanced sensitivity
            settings or config file. This tool does not write to the game automatically (anti-cheat safe).
          </div>
        </div>
      </div>
    </div>
  );
}
