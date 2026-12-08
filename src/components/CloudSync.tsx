import { useState } from 'react';
import type { AppStore } from '../store';
import type { Profile } from '../types';
import type { ThemeApi } from '../theme';
import { sanitizeTheme } from '../theme';
import {
  PASSPHRASE_REQUIRED,
  createGist,
  deserialize,
  findSyncGist,
  loadConfig,
  mergeProfiles,
  readGist,
  saveConfig,
  serialize,
  stripForSync,
  updateGist,
  verifyToken,
  EMPTY_CONFIG,
  type SyncConfig,
  type SyncPayload,
} from '../cloud';

// Kept in memory only, so it survives switching tabs but never touches disk.
let sessionPassphrase = '';

const TOKEN_URL =
  'https://github.com/settings/tokens/new?scopes=gist&description=BF6%20Apex%20Manager%20sync';

export function CloudSync({ store, themeApi }: { store: AppStore; themeApi: ThemeApi }) {
  const { state, replaceProfiles } = store;
  const { theme, setTheme } = themeApi;
  const [cfg, setCfgState] = useState<SyncConfig>(loadConfig);
  const [tokenInput, setTokenInput] = useState('');
  const [pass, setPassState] = useState(sessionPassphrase);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const setCfg = (next: SyncConfig) => {
    setCfgState(next);
    saveConfig(next);
  };
  const setPass = (v: string) => {
    sessionPassphrase = v;
    setPassState(v);
  };

  const connected = !!cfg.token;
  const newestLocal = Math.max(0, ...state.profiles.map((p) => p.updatedAt));
  const unsynced = newestLocal > cfg.lastSyncedAt;

  const run = async (label: string, fn: () => Promise<string>) => {
    setBusy(true);
    setMsg(null);
    try {
      const text = await fn();
      setMsg({ ok: true, text });
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e);
      setMsg({
        ok: false,
        text: m === PASSPHRASE_REQUIRED ? 'The cloud copy is encrypted. Enter your passphrase and try again.' : `${label} failed: ${m}`,
      });
    } finally {
      setBusy(false);
    }
  };

  const payloadFor = (profiles: Profile[]): SyncPayload => ({
    app: 'bf6-apex-manager',
    schema: 1,
    savedAt: Date.now(),
    profiles: stripForSync(profiles),
    theme,
  });

  const connect = () =>
    run('Connect', async () => {
      const token = tokenInput.trim();
      if (!token) throw new Error('Paste a token first.');
      const login = await verifyToken(token);
      const gistId = (await findSyncGist(token)) ?? '';
      setCfg({ ...cfg, token, login, gistId });
      setTokenInput('');
      return gistId
        ? `Connected as ${login}. Found your existing sync gist.`
        : `Connected as ${login}. No sync gist yet; your first push creates one.`;
    });

  const disconnect = () => {
    if (!window.confirm('Remove the token from this browser? Your cloud copy stays on GitHub.')) return;
    setCfg(EMPTY_CONFIG);
    setMsg({ ok: true, text: 'Disconnected. The token was removed from this browser.' });
  };

  const push = () =>
    run('Push', async () => {
      const content = await serialize(payloadFor(state.profiles), pass);
      let gistId = cfg.gistId;
      if (gistId) await updateGist(cfg.token, gistId, content);
      else gistId = await createGist(cfg.token, content);
      setCfg({ ...cfg, gistId, lastSyncedAt: Date.now() });
      return `Pushed ${state.profiles.length} profile(s)${pass ? ' (encrypted)' : ' (not encrypted)'}.`;
    });

  const pull = () => {
    if (!window.confirm('Replace the profiles on this device with the cloud copy? Local-only profiles will be removed.')) return;
    return run('Pull', async () => {
      if (!cfg.gistId) throw new Error('There is no cloud copy yet. Push first.');
      const remote = await deserialize(await readGist(cfg.token, cfg.gistId), pass);
      const profiles = remote.profiles.map((r) => ({
        ...r,
        versions: state.profiles.find((l) => l.id === r.id)?.versions ?? [],
      }));
      replaceProfiles(profiles);
      if (remote.theme) setTheme(sanitizeTheme(remote.theme));
      setCfg({ ...cfg, lastSyncedAt: Date.now() });
      return `Pulled ${profiles.length} profile(s) from the cloud.`;
    });
  };

  const sync = () =>
    run('Sync', async () => {
      if (!cfg.gistId) {
        const content = await serialize(payloadFor(state.profiles), pass);
        const gistId = await createGist(cfg.token, content);
        setCfg({ ...cfg, gistId, lastSyncedAt: Date.now() });
        return 'No cloud copy existed, so one was created from this device.';
      }
      const remote = await deserialize(await readGist(cfg.token, cfg.gistId), pass);
      const merged = mergeProfiles(state.profiles, remote.profiles);
      replaceProfiles(merged.profiles);
      await updateGist(cfg.token, cfg.gistId, await serialize(payloadFor(merged.profiles), pass));
      setCfg({ ...cfg, lastSyncedAt: Date.now() });
      return `Synced. ${merged.updated} updated from the cloud, ${merged.added} added, ${merged.kept} kept from this device.`;
    });

  return (
    <div className="card">
      <div className="card-title" style={{ marginBottom: 6 }}>Cloud Sync (GitHub Gist)</div>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.6 }}>
        Stores your profiles in a private gist on your own GitHub account. There is no Apex Manager server. Version
        history stays on each device and is not uploaded.
      </p>

      {!connected ? (
        <>
          <ol style={{ fontSize: 13, color: 'var(--text-muted)', paddingLeft: 18, lineHeight: 1.7, marginBottom: 12 }}>
            <li>
              <a href={TOKEN_URL} target="_blank" rel="noreferrer">Create a token</a> with only the <code>gist</code> scope.
            </li>
            <li>Paste it below and connect.</li>
          </ol>
          <div className="form-row">
            <label className="label">GitHub token</label>
            <input
              className="input"
              type="password"
              autoComplete="off"
              placeholder="ghp_… or github_pat_…"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
            />
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => void connect()} disabled={busy || !tokenInput.trim()}>
            {busy ? 'Connecting…' : 'Connect'}
          </button>
        </>
      ) : (
        <>
          <div className="flex gap-2 items-center" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
            <span className="badge badge-success">Connected as {cfg.login || 'GitHub'}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {cfg.lastSyncedAt ? `Last synced ${new Date(cfg.lastSyncedAt).toLocaleString()}` : 'Not synced yet'}
              {unsynced && cfg.lastSyncedAt ? ' · local changes since then' : ''}
            </span>
          </div>

          <div className="form-row">
            <label className="label">Encryption passphrase (recommended)</label>
            <input
              className="input"
              type="password"
              autoComplete="new-password"
              placeholder="Leave empty to store unencrypted"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
            />
            <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>
              Encrypts in your browser (AES-GCM) before upload. It is kept in memory for this session only, so you need to
              enter it again after reloading. If you lose it, the cloud copy cannot be recovered.
            </span>
          </div>

          <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-sm" onClick={() => void sync()} disabled={busy}>Sync (merge)</button>
            <button className="btn btn-secondary btn-sm" onClick={() => void push()} disabled={busy}>Push (overwrite cloud)</button>
            <button className="btn btn-secondary btn-sm" onClick={() => void pull()} disabled={busy || !cfg.gistId}>Pull (overwrite local)</button>
            <button className="btn btn-ghost btn-sm" onClick={disconnect} disabled={busy}>Disconnect</button>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 10, lineHeight: 1.6 }}>
            Sync merges by profile: whichever copy changed most recently wins, and profiles that exist on only one side
            are kept. Deletions do not propagate through a merge, so use Push or Pull to make one side authoritative.
          </p>
        </>
      )}

      {msg && (
        <div
          style={{
            marginTop: 12,
            padding: '8px 12px',
            borderRadius: 6,
            fontSize: 13,
            background: 'var(--bg-elevated)',
            border: `1px solid ${msg.ok ? 'var(--success)' : 'var(--danger)'}`,
          }}
        >
          {msg.text}
        </div>
      )}

      <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 12, lineHeight: 1.6 }}>
        The token is saved in this browser's local storage so you stay connected. Anyone with access to this browser
        profile could read it, so use a token with only the gist scope and do not connect on shared computers. A "secret"
        gist is unlisted, not access-controlled: anyone with the link can read it, which is why the passphrase matters.
      </p>
    </div>
  );
}
