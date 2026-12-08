import { useCallback, useEffect, useMemo, useState } from 'react';
import { WEAPONS_DATABASE, type WeaponTier } from './weaponsDatabase';
import { VEHICLE_BUILDS } from './vehiclesDatabase';

export interface MetaNote {
  date: string;
  text: string;
}

export interface MetaFeed {
  updated: string;
  patch?: string;
  source?: string;
  weaponTiers: Record<string, WeaponTier>;
  vehicleTiers: Record<string, WeaponTier>;
  notes: MetaNote[];
}

export interface MetaChange {
  kind: 'Weapon' | 'Vehicle';
  name: string;
  from: WeaponTier;
  to: WeaponTier;
}

const URL_KEY = 'bf6-apex-meta-url';
const CACHE_KEY = 'bf6-apex-meta-cache';
const SEEN_KEY = 'bf6-apex-meta-seen';
const TIERS = ['S', 'A', 'B', 'C', 'D'];
const REFRESH_MS = 15 * 60 * 1000;

export const RAW_GITHUB_URL =
  'https://raw.githubusercontent.com/Njoyysssss/bf6-apex-manager/main/public/meta.json';

export function defaultMetaUrl(): string {
  return new URL('meta.json', document.baseURI).href;
}

function cleanTiers(input: unknown): Record<string, WeaponTier> {
  const out: Record<string, WeaponTier> = {};
  if (input && typeof input === 'object') {
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (typeof v === 'string' && TIERS.includes(v)) out[k] = v as WeaponTier;
    }
  }
  return out;
}

export function parseFeed(raw: unknown): MetaFeed | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.updated !== 'string') return null;
  const notes: MetaNote[] = Array.isArray(o.notes)
    ? o.notes
        .filter((n): n is { date?: unknown; text: string } => !!n && typeof (n as { text?: unknown }).text === 'string')
        .map((n) => ({ date: typeof n.date === 'string' ? n.date : '', text: n.text }))
    : [];
  return {
    updated: o.updated,
    patch: typeof o.patch === 'string' ? o.patch : undefined,
    source: typeof o.source === 'string' ? o.source : undefined,
    weaponTiers: cleanTiers(o.weaponTiers),
    vehicleTiers: cleanTiers(o.vehicleTiers),
    notes,
  };
}

function readCache(): MetaFeed | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? parseFeed(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function diffFeed(feed: MetaFeed | null): MetaChange[] {
  if (!feed) return [];
  const changes: MetaChange[] = [];
  for (const w of WEAPONS_DATABASE) {
    const to = feed.weaponTiers[w.name];
    if (to && to !== w.tier) changes.push({ kind: 'Weapon', name: w.name, from: w.tier, to });
  }
  for (const v of VEHICLE_BUILDS) {
    const to = feed.vehicleTiers[v.name];
    if (to && to !== v.tier) changes.push({ kind: 'Vehicle', name: v.name, from: v.tier, to });
  }
  return changes;
}

export type MetaStatus = 'idle' | 'loading' | 'ok' | 'error';

export function useMeta() {
  const [url, setUrlState] = useState<string>(() => localStorage.getItem(URL_KEY) || defaultMetaUrl());
  const [feed, setFeed] = useState<MetaFeed | null>(readCache);
  const [status, setStatus] = useState<MetaStatus>('idle');
  const [error, setError] = useState('');
  const [checkedAt, setCheckedAt] = useState(0);
  const [seen, setSeen] = useState(() => localStorage.getItem(SEEN_KEY) ?? '');

  const refresh = useCallback(async () => {
    setStatus('loading');
    try {
      const sep = url.includes('?') ? '&' : '?';
      const res = await fetch(`${url}${sep}t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const parsed = parseFeed(await res.json());
      if (!parsed) throw new Error('File is not a valid meta feed (needs an "updated" field)');
      setFeed(parsed);
      localStorage.setItem(CACHE_KEY, JSON.stringify(parsed));
      setError('');
      setStatus('ok');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus('error');
    }
    setCheckedAt(Date.now());
  }, [url]);

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), REFRESH_MS);
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', onFocus);
    };
  }, [refresh]);

  const setUrl = useCallback((next: string) => {
    const value = next.trim() || defaultMetaUrl();
    localStorage.setItem(URL_KEY, value);
    setUrlState(value);
  }, []);

  const markSeen = useCallback(() => {
    if (!feed) return;
    const stamp = `${feed.updated}|${feed.patch ?? ''}|${feed.notes.length}`;
    localStorage.setItem(SEEN_KEY, stamp);
    setSeen(stamp);
  }, [feed]);

  const stamp = feed ? `${feed.updated}|${feed.patch ?? ''}|${feed.notes.length}` : '';
  const hasUnseen = !!feed && stamp !== seen && (diffFeed(feed).length > 0 || feed.notes.length > 0);

  const changes = useMemo(() => diffFeed(feed), [feed]);
  const weaponTier = useCallback(
    (name: string, base: WeaponTier): WeaponTier => feed?.weaponTiers[name] ?? base,
    [feed]
  );
  const vehicleTier = useCallback(
    (name: string, base: WeaponTier): WeaponTier => feed?.vehicleTiers[name] ?? base,
    [feed]
  );

  return { url, setUrl, feed, status, error, checkedAt, refresh, changes, weaponTier, vehicleTier, hasUnseen, markSeen };
}

export type MetaApi = ReturnType<typeof useMeta>;
