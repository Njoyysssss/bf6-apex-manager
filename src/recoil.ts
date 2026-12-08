import type { RecoilParams } from './types';

export interface RecoilPoint {
  shot: number;
  t: number; // seconds since first shot
  x: number;
  y: number;
}

export const DEFAULT_RECOIL: RecoilParams = {
  rpm: 700,
  magSize: 30,
  verticalPerShot: 1,
  verticalRamp: 0.25,
  horizontalDrift: 0.05,
  swingAmp: 0.6,
  swingPeriod: 9,
  randomness: 0.25,
  seed: 7,
};

function mulberry32(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Parametric recoil model. Units are arbitrary: use whatever you measure in the training range. */
export function generateRecoil(p: RecoilParams): RecoilPoint[] {
  const n = Math.max(1, Math.round(p.magSize));
  const dt = 60 / Math.max(1, p.rpm);
  const rnd = mulberry32(p.seed);
  const pts: RecoilPoint[] = [{ shot: 0, t: 0, x: 0, y: 0 }];
  let y = 0;
  for (let i = 1; i <= n; i++) {
    const frac = n > 1 ? (i - 1) / (n - 1) : 0;
    y += p.verticalPerShot * (1 + p.verticalRamp * frac);
    const sway = p.swingAmp * Math.sin((2 * Math.PI * i) / Math.max(1, p.swingPeriod));
    const jitter = (rnd() - 0.5) * 2 * p.randomness;
    pts.push({ shot: i, t: i * dt, x: p.horizontalDrift * i + sway + jitter, y });
  }
  return pts;
}

/** Parse measured positions, one shot per line: "x,y" (also accepts spaces, tabs or semicolons). */
export function parseCustomPoints(text: string, rpm: number): RecoilPoint[] {
  const dt = 60 / Math.max(1, rpm);
  const pts: RecoilPoint[] = [{ shot: 0, t: 0, x: 0, y: 0 }];
  for (const line of text.split(/\r?\n/)) {
    const parts = line.trim().split(/[\s,;]+/).filter(Boolean);
    if (parts.length < 2) continue;
    const x = Number(parts[0]);
    const y = Number(parts[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    const shot = pts.length;
    pts.push({ shot, t: shot * dt, x, y });
  }
  return pts;
}

export interface RecoilStats {
  shots: number;
  duration: number;
  totalClimb: number;
  climbPerSecond: number;
  finalDrift: number;
  lateralRange: number;
  maxLateral: number;
}

export function recoilStats(pts: RecoilPoint[]): RecoilStats {
  const last = pts[pts.length - 1];
  const xs = pts.map((p) => p.x);
  return {
    shots: pts.length - 1,
    duration: last.t,
    totalClimb: last.y,
    climbPerSecond: last.t > 0 ? last.y / last.t : 0,
    finalDrift: last.x,
    lateralRange: Math.max(...xs) - Math.min(...xs),
    maxLateral: Math.max(...xs.map((v) => Math.abs(v))),
  };
}

export interface CompensationRow {
  shot: number;
  dx: number;
  dy: number;
  cumX: number;
  cumY: number;
}

/** Per-shot counter-pull needed to hold the crosshair still. */
export function compensation(pts: RecoilPoint[]): CompensationRow[] {
  const rows: CompensationRow[] = [];
  for (let i = 1; i < pts.length; i++) {
    rows.push({
      shot: i,
      dx: -(pts[i].x - pts[i - 1].x),
      dy: -(pts[i].y - pts[i - 1].y),
      cumX: -pts[i].x,
      cumY: -pts[i].y,
    });
  }
  return rows;
}
