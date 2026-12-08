export interface ChartPoint {
  x: number;
  y: number;
}

export interface ChartSeries {
  name: string;
  color: string;
  points: ChartPoint[];
  dots?: boolean;
  numbered?: boolean;
  dashed?: boolean;
}

interface XYChartProps {
  series: ChartSeries[];
  xLabel?: string;
  yLabel?: string;
  height?: number;
  xDomain?: [number, number];
  yDomain?: [number, number];
  equalAspect?: boolean;
}

const W = 560;
const PAD = { left: 48, right: 16, top: 14, bottom: 36 };

function niceTicks(min: number, max: number, count = 5): number[] {
  const span = max - min || 1;
  const raw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
  const start = Math.ceil(min / step) * step;
  const out: number[] = [];
  for (let v = start; v <= max + step * 1e-6; v += step) {
    out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  }
  return out;
}

const fmt = (v: number) => String(Number(v.toFixed(2)));

export function XYChart({
  series,
  xLabel,
  yLabel,
  height = 260,
  xDomain,
  yDomain,
  equalAspect = false,
}: XYChartProps) {
  const all = series.flatMap((s) => s.points);
  const H = height;
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  let xMin = xDomain?.[0] ?? Math.min(0, ...all.map((p) => p.x));
  let xMax = xDomain?.[1] ?? Math.max(0, ...all.map((p) => p.x));
  let yMin = yDomain?.[0] ?? Math.min(0, ...all.map((p) => p.y));
  let yMax = yDomain?.[1] ?? Math.max(0, ...all.map((p) => p.y));
  if (!xDomain) {
    const m = (xMax - xMin || 1) * 0.06;
    xMin -= m;
    xMax += m;
  }
  if (!yDomain) {
    const m = (yMax - yMin || 1) * 0.06;
    yMin -= m;
    yMax += m;
  }

  if (equalAspect) {
    const xs = xMax - xMin || 1;
    const ys = yMax - yMin || 1;
    if (xs / plotW > ys / plotH) {
      const target = (xs / plotW) * plotH;
      const mid = (yMin + yMax) / 2;
      yMin = mid - target / 2;
      yMax = mid + target / 2;
    } else {
      const target = (ys / plotH) * plotW;
      const mid = (xMin + xMax) / 2;
      xMin = mid - target / 2;
      xMax = mid + target / 2;
    }
  }

  const sx = (x: number) => PAD.left + ((x - xMin) / (xMax - xMin || 1)) * plotW;
  const sy = (y: number) => PAD.top + plotH - ((y - yMin) / (yMax - yMin || 1)) * plotH;

  const xTicks = niceTicks(xMin, xMax);
  const yTicks = niceTicks(yMin, yMax);
  const textStyle = { fill: 'var(--text-dim)', fontSize: 10 } as const;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x={0} y={0} width={W} height={H} style={{ fill: 'var(--bg-elevated)' }} rx={6} />
        {xTicks.map((t) => (
          <g key={`x${t}`}>
            <line x1={sx(t)} x2={sx(t)} y1={PAD.top} y2={PAD.top + plotH} style={{ stroke: 'var(--border)', strokeWidth: 1 }} />
            <text x={sx(t)} y={H - PAD.bottom + 14} textAnchor="middle" style={textStyle}>{fmt(t)}</text>
          </g>
        ))}
        {yTicks.map((t) => (
          <g key={`y${t}`}>
            <line x1={PAD.left} x2={PAD.left + plotW} y1={sy(t)} y2={sy(t)} style={{ stroke: 'var(--border)', strokeWidth: 1 }} />
            <text x={PAD.left - 6} y={sy(t) + 3} textAnchor="end" style={textStyle}>{fmt(t)}</text>
          </g>
        ))}
        {xMin < 0 && xMax > 0 && (
          <line x1={sx(0)} x2={sx(0)} y1={PAD.top} y2={PAD.top + plotH} style={{ stroke: 'var(--text-dim)', strokeWidth: 1 }} />
        )}
        {yMin < 0 && yMax > 0 && (
          <line x1={PAD.left} x2={PAD.left + plotW} y1={sy(0)} y2={sy(0)} style={{ stroke: 'var(--text-dim)', strokeWidth: 1 }} />
        )}
        {xLabel && (
          <text x={PAD.left + plotW / 2} y={H - 4} textAnchor="middle" style={{ ...textStyle, fill: 'var(--text-muted)' }}>
            {xLabel}
          </text>
        )}
        {yLabel && (
          <text
            x={12}
            y={PAD.top + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90 12 ${PAD.top + plotH / 2})`}
            style={{ ...textStyle, fill: 'var(--text-muted)' }}
          >
            {yLabel}
          </text>
        )}
        {series.map((s) => {
          if (!s.points.length) return null;
          const d = s.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
          return (
            <g key={s.name}>
              <path
                d={d}
                fill="none"
                style={{ stroke: s.color, strokeWidth: 2, strokeDasharray: s.dashed ? '5 4' : undefined }}
              />
              {s.dots &&
                s.points.map((p, i) => (
                  <g key={i}>
                    <circle cx={sx(p.x)} cy={sy(p.y)} r={s.numbered ? 3.2 : 4} style={{ fill: s.color }} />
                    {s.numbered && (i === 0 || (i + 1) % 5 === 0) && (
                      <text x={sx(p.x) + 6} y={sy(p.y) - 5} style={{ ...textStyle, fill: s.color }}>{i}</text>
                    )}
                  </g>
                ))}
            </g>
          );
        })}
      </svg>
      {series.length > 1 && (
        <div className="flex gap-3" style={{ flexWrap: 'wrap', marginTop: 6 }}>
          {series.map((s) => (
            <span key={s.name} style={{ fontSize: 11, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: s.color, display: 'inline-block' }} />
              {s.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
