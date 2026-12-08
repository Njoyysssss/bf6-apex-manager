import { useCallback, useState } from 'react';

export interface ThemePreset {
  id: string;
  name: string;
  scheme: 'dark' | 'light';
  accent: string;
  vars: {
    bgDeep: string;
    bgPanel: string;
    bgElevated: string;
    bgHover: string;
    border: string;
    text: string;
    textMuted: string;
    textDim: string;
  };
}

export interface ThemeSettings {
  presetId: string;
  accent: string | null; // custom accent overrides the preset's
  radius: number;
  fontSize: number;
}

const dark = (
  bgDeep: string, bgPanel: string, bgElevated: string, bgHover: string, border: string
): ThemePreset['vars'] => ({
  bgDeep, bgPanel, bgElevated, bgHover, border,
  text: '#e8eaed', textMuted: '#8b93a7', textDim: '#5c657a',
});

export const THEME_PRESETS: ThemePreset[] = [
  { id: 'battlefield', name: 'Battlefield', scheme: 'dark', accent: '#e85d04', vars: dark('#0a0c0f', '#12151a', '#1a1e26', '#222833', '#2a3140') },
  { id: 'arctic', name: 'Arctic', scheme: 'dark', accent: '#4cc9f0', vars: dark('#080c12', '#0e141c', '#151d28', '#1c2736', '#263446') },
  { id: 'phantom', name: 'Phantom', scheme: 'dark', accent: '#3ddc84', vars: dark('#070b09', '#0d1411', '#131c18', '#1a2621', '#243229') },
  { id: 'crimson', name: 'Crimson', scheme: 'dark', accent: '#e63946', vars: dark('#0d0809', '#150e10', '#1d1316', '#271a1e', '#38242a') },
  { id: 'violet', name: 'Violet', scheme: 'dark', accent: '#9d6bff', vars: dark('#0a0910', '#110f1a', '#181526', '#211e33', '#302b47') },
  {
    id: 'daylight', name: 'Daylight', scheme: 'light', accent: '#d9530a',
    vars: {
      bgDeep: '#eef0f4', bgPanel: '#ffffff', bgElevated: '#f4f6fa', bgHover: '#e6e9f0', border: '#d3d8e2',
      text: '#1a1e26', textMuted: '#5a6275', textDim: '#8a92a6',
    },
  },
];

export const DEFAULT_THEME: ThemeSettings = { presetId: 'battlefield', accent: null, radius: 8, fontSize: 14 };

const KEY = 'bf6-apex-theme';

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

function lighten(hex: string, amount: number): string {
  const [r, g, b] = parseHex(hex);
  return toHex(r + (255 - r) * amount, g + (255 - g) * amount, b + (255 - b) * amount);
}

function rgba(hex: string, alpha: number): string {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function sanitizeTheme(input: unknown): ThemeSettings {
  const o = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const presetId = THEME_PRESETS.some((p) => p.id === o.presetId) ? (o.presetId as string) : DEFAULT_THEME.presetId;
  const accent = typeof o.accent === 'string' && /^#[0-9a-fA-F]{6}$/.test(o.accent) ? o.accent : null;
  const num = (v: unknown, min: number, max: number, d: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : d;
  return { presetId, accent, radius: num(o.radius, 0, 16, 8), fontSize: num(o.fontSize, 12, 18, 14) };
}

export function loadTheme(): ThemeSettings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? sanitizeTheme(JSON.parse(raw)) : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyTheme(t: ThemeSettings) {
  const preset = THEME_PRESETS.find((p) => p.id === t.presetId) ?? THEME_PRESETS[0];
  const accent = t.accent ?? preset.accent;
  const root = document.documentElement;
  const set = (k: string, v: string) => root.style.setProperty(k, v);
  set('--bg-deep', preset.vars.bgDeep);
  set('--bg-panel', preset.vars.bgPanel);
  set('--bg-elevated', preset.vars.bgElevated);
  set('--bg-hover', preset.vars.bgHover);
  set('--border', preset.vars.border);
  set('--text', preset.vars.text);
  set('--text-muted', preset.vars.textMuted);
  set('--text-dim', preset.vars.textDim);
  set('--accent', accent);
  set('--accent-hover', lighten(accent, 0.18));
  set('--accent-dim', rgba(accent, preset.scheme === 'light' ? 0.12 : 0.15));
  set('--border-focus', accent);
  set('--radius', `${t.radius}px`);
  set('--radius-sm', `${Math.max(2, Math.round(t.radius / 2))}px`);
  set('--font-size', `${t.fontSize}px`);
  root.style.colorScheme = preset.scheme;
  root.dataset.theme = preset.id;
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeSettings>(loadTheme);

  const setTheme = useCallback((next: ThemeSettings) => {
    const clean = sanitizeTheme(next);
    setThemeState(clean);
    applyTheme(clean);
    try {
      localStorage.setItem(KEY, JSON.stringify(clean));
    } catch {
      // storage unavailable; the theme still applies for this session
    }
  }, []);

  return { theme, setTheme };
}

export type ThemeApi = ReturnType<typeof useTheme>;
