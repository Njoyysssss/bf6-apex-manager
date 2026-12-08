import { useRef, useState } from 'react';
import type { ThemeApi } from '../theme';
import { DEFAULT_THEME, THEME_PRESETS, sanitizeTheme } from '../theme';

export function ThemeSettings({ themeApi }: { themeApi: ThemeApi }) {
  const { theme, setTheme } = themeApi;
  const preset = THEME_PRESETS.find((p) => p.id === theme.presetId) ?? THEME_PRESETS[0];
  const accent = theme.accent ?? preset.accent;
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');

  const exportTheme = () => {
    const blob = new Blob([JSON.stringify(theme, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bf6-apex-theme.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importTheme = async (file: File) => {
    try {
      setTheme(sanitizeTheme(JSON.parse(await file.text())));
      setMsg('Theme imported');
    } catch {
      setMsg('That file is not a valid theme');
    }
  };

  return (
    <div className="card">
      <div className="card-title" style={{ marginBottom: 12 }}>Theme</div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10, marginBottom: 16 }}>
        {THEME_PRESETS.map((p) => {
          const active = p.id === theme.presetId;
          return (
            <button
              key={p.id}
              onClick={() => setTheme({ ...theme, presetId: p.id, accent: null })}
              style={{
                textAlign: 'left',
                padding: 8,
                borderRadius: 'var(--radius)',
                border: `2px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                background: 'var(--bg-elevated)',
              }}
            >
              <div style={{ display: 'flex', height: 26, borderRadius: 4, overflow: 'hidden', marginBottom: 6, border: '1px solid var(--border)' }}>
                <span style={{ flex: 2, background: p.vars.bgDeep }} />
                <span style={{ flex: 2, background: p.vars.bgPanel }} />
                <span style={{ flex: 1, background: p.accent }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 500 }}>{p.name}</span>
            </button>
          );
        })}
      </div>

      <div className="form-row">
        <label className="label">Accent colour</label>
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={accent}
            onChange={(e) => setTheme({ ...theme, accent: e.target.value })}
            style={{ width: 44, height: 32, border: '1px solid var(--border)', borderRadius: 4, background: 'none', padding: 2 }}
          />
          <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text-muted)' }}>{accent}</span>
          {theme.accent && (
            <button className="btn btn-ghost btn-sm" onClick={() => setTheme({ ...theme, accent: null })}>Use preset accent</button>
          )}
        </div>
      </div>

      <div className="form-row">
        <label className="label" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Corner radius</span><span style={{ fontFamily: 'var(--mono)' }}>{theme.radius}px</span>
        </label>
        <input type="range" min={0} max={16} value={theme.radius} onChange={(e) => setTheme({ ...theme, radius: Number(e.target.value) })} style={{ width: '100%', accentColor: 'var(--accent)' }} />
      </div>

      <div className="form-row">
        <label className="label" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Text size</span><span style={{ fontFamily: 'var(--mono)' }}>{theme.fontSize}px</span>
        </label>
        <input type="range" min={12} max={18} value={theme.fontSize} onChange={(e) => setTheme({ ...theme, fontSize: Number(e.target.value) })} style={{ width: '100%', accentColor: 'var(--accent)' }} />
      </div>

      <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
        <button className="btn btn-secondary btn-sm" onClick={() => setTheme(DEFAULT_THEME)}>Reset theme</button>
        <button className="btn btn-secondary btn-sm" onClick={exportTheme}>Export</button>
        <button className="btn btn-secondary btn-sm" onClick={() => fileRef.current?.click()}>Import</button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void importTheme(f);
            e.target.value = '';
          }}
        />
        {msg && <span style={{ fontSize: 12, color: 'var(--text-muted)', alignSelf: 'center' }}>{msg}</span>}
      </div>
    </div>
  );
}
