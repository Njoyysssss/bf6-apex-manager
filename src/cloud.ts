import type { Profile } from './types';
import type { ThemeSettings } from './theme';

const API = 'https://api.github.com';
export const SYNC_FILE = 'bf6-apex-manager-sync.json';
const CONFIG_KEY = 'bf6-apex-sync';
const PBKDF2_ITERATIONS = 250_000;

export interface SyncConfig {
  token: string;
  gistId: string;
  login: string;
  lastSyncedAt: number;
}

export interface SyncPayload {
  app: 'bf6-apex-manager';
  schema: 1;
  savedAt: number;
  profiles: Profile[];
  theme?: ThemeSettings;
}

export const EMPTY_CONFIG: SyncConfig = { token: '', gistId: '', login: '', lastSyncedAt: 0 };

export function loadConfig(): SyncConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    return raw ? { ...EMPTY_CONFIG, ...(JSON.parse(raw) as Partial<SyncConfig>) } : EMPTY_CONFIG;
  } catch {
    return EMPTY_CONFIG;
  }
}

export function saveConfig(c: SyncConfig) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(c));
}

// ---- GitHub Gist API -------------------------------------------------------

async function gh(token: string, path: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (res.status === 401) throw new Error('GitHub rejected the token. Check it is correct and has the gist scope.');
  if (res.status === 403 || res.status === 429) throw new Error('GitHub refused the request (rate limit or missing permission). Try again shortly.');
  if (res.status === 404) throw new Error('Not found. The gist may have been deleted, or the token cannot see it.');
  if (!res.ok) throw new Error(`GitHub error ${res.status}`);
  return res;
}

export async function verifyToken(token: string): Promise<string> {
  const res = await gh(token, '/user');
  const data = (await res.json()) as { login?: string };
  return data.login ?? 'unknown';
}

export async function findSyncGist(token: string): Promise<string | null> {
  for (let page = 1; page <= 3; page++) {
    const res = await gh(token, `/gists?per_page=100&page=${page}`);
    const list = (await res.json()) as { id: string; files: Record<string, unknown> }[];
    const hit = list.find((g) => SYNC_FILE in g.files);
    if (hit) return hit.id;
    if (list.length < 100) break;
  }
  return null;
}

export async function createGist(token: string, content: string): Promise<string> {
  const res = await gh(token, '/gists', {
    method: 'POST',
    body: JSON.stringify({
      description: 'BF6 Apex Manager profile sync',
      public: false,
      files: { [SYNC_FILE]: { content } },
    }),
  });
  return ((await res.json()) as { id: string }).id;
}

export async function updateGist(token: string, id: string, content: string): Promise<void> {
  await gh(token, `/gists/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ files: { [SYNC_FILE]: { content } } }),
  });
}

export async function readGist(token: string, id: string): Promise<string> {
  const res = await gh(token, `/gists/${id}`);
  const data = (await res.json()) as {
    files: Record<string, { content?: string; truncated?: boolean; raw_url?: string }>;
  };
  const file = data.files[SYNC_FILE];
  if (!file) throw new Error(`The gist has no ${SYNC_FILE} file.`);
  if (file.truncated && file.raw_url) {
    const raw = await fetch(file.raw_url);
    if (!raw.ok) throw new Error('Could not download the full sync file.');
    return raw.text();
  }
  return file.content ?? '';
}

// ---- Encryption (AES-GCM, key from passphrase via PBKDF2) -------------------

interface Envelope {
  app: 'bf6-apex-manager';
  encrypted: true;
  iter: number;
  salt: string;
  iv: string;
  data: string;
}

function toB64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(s);
}

function fromB64(b64: string): Uint8Array<ArrayBuffer> {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveKey(pass: string, salt: Uint8Array<ArrayBuffer>, iter: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function serialize(payload: SyncPayload, passphrase: string): Promise<string> {
  const plain = JSON.stringify(payload);
  if (!passphrase) return plain;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt, PBKDF2_ITERATIONS);
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain));
  const env: Envelope = {
    app: 'bf6-apex-manager',
    encrypted: true,
    iter: PBKDF2_ITERATIONS,
    salt: toB64(salt),
    iv: toB64(iv),
    data: toB64(new Uint8Array(cipher)),
  };
  return JSON.stringify(env);
}

export const PASSPHRASE_REQUIRED = 'PASSPHRASE_REQUIRED';

export function isEncrypted(content: string): boolean {
  try {
    return (JSON.parse(content) as { encrypted?: boolean }).encrypted === true;
  } catch {
    return false;
  }
}

export async function deserialize(content: string, passphrase: string): Promise<SyncPayload> {
  let obj: unknown;
  try {
    obj = JSON.parse(content);
  } catch {
    throw new Error('The sync file is not valid JSON.');
  }
  let payload = obj as Partial<SyncPayload> & Partial<Envelope>;
  if (payload.encrypted) {
    if (!passphrase) throw new Error(PASSPHRASE_REQUIRED);
    try {
      const env = payload as Envelope;
      const key = await deriveKey(passphrase, fromB64(env.salt), env.iter);
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(env.iv) }, key, fromB64(env.data));
      payload = JSON.parse(new TextDecoder().decode(plain)) as SyncPayload;
    } catch {
      throw new Error('Wrong passphrase, or the data is damaged.');
    }
  }
  if (payload.app !== 'bf6-apex-manager' || !Array.isArray(payload.profiles)) {
    throw new Error('This file is not a BF6 Apex Manager sync file.');
  }
  return payload as SyncPayload;
}

// ---- Merging ----------------------------------------------------------------

/** Version history stays on each device; it is not uploaded. */
export function stripForSync(profiles: Profile[]): Profile[] {
  return profiles.map((p) => ({ ...p, versions: [] }));
}

export interface MergeResult {
  profiles: Profile[];
  added: number;
  updated: number;
  kept: number;
}

/** Union by profile id. When both sides have a profile, the one changed most recently wins. */
export function mergeProfiles(local: Profile[], remote: Profile[]): MergeResult {
  const out: Profile[] = [];
  let added = 0;
  let updated = 0;
  let kept = 0;
  for (const l of local) {
    const r = remote.find((x) => x.id === l.id);
    if (r && r.updatedAt > l.updatedAt) {
      out.push({ ...r, versions: l.versions, isActive: l.isActive });
      updated++;
    } else {
      out.push(l);
      kept++;
    }
  }
  for (const r of remote) {
    if (!local.some((l) => l.id === r.id)) {
      out.push({ ...r, versions: [], isActive: false });
      added++;
    }
  }
  return { profiles: out, added, updated, kept };
}
