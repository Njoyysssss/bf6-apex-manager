import { useEffect, useState } from 'react';
import type { MetaApi } from '../meta';
import { RAW_GITHUB_URL, defaultMetaUrl } from '../meta';

export function Meta({ meta }: { meta: MetaApi }) {
  const { feed, status, error, checkedAt, url, setUrl, refresh, changes, markSeen } = meta;
  const [draft, setDraft] = useState(url);

  useEffect(() => {
    markSeen();
  }, [markSeen]);

  useEffect(() => setDraft(url), [url]);

  const sortedNotes = feed ? [...feed.notes].sort((a, b) => b.date.localeCompare(a.date)) : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 600 }}>Meta Feed</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Tier changes and patch notes loaded from a JSON file you control. Checked on load, every 15 minutes, and
            when you return to this tab.
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => void refresh()} disabled={status === 'loading'}>
          {status === 'loading' ? 'Checking…' : 'Check now'}
        </button>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Feed updated</div>
          <div className="stat-value" style={{ fontSize: 18 }}>{feed?.updated ?? '—'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Patch</div>
          <div className="stat-value" style={{ fontSize: 18 }}>{feed?.patch || '—'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Tier changes</div>
          <div className="stat-value">{changes.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Last check</div>
          <div className="stat-value" style={{ fontSize: 14 }}>{checkedAt ? new Date(checkedAt).toLocaleTimeString() : '—'}</div>
        </div>
      </div>

      {status === 'error' && (
        <div className="card" style={{ borderColor: 'var(--danger)' }}>
          <strong style={{ color: 'var(--danger)' }}>Could not load the feed.</strong>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            {error}. {feed ? 'Showing the last copy that loaded successfully.' : 'Using the built-in database.'}
          </p>
        </div>
      )}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card" style={{ padding: 0 }}>
          <div className="card-title" style={{ padding: '12px 16px 0' }}>Tier changes vs built-in data</div>
          {changes.length === 0 ? (
            <div className="empty" style={{ padding: '1.5rem' }}>No differences. The feed matches the built-in tiers.</div>
          ) : (
            <table className="table">
              <thead><tr><th>Type</th><th>Name</th><th>Was</th><th>Now</th></tr></thead>
              <tbody>
                {changes.map((c) => (
                  <tr key={`${c.kind}-${c.name}`}>
                    <td><span className="badge badge-muted">{c.kind}</span></td>
                    <td style={{ fontWeight: 500 }}>{c.name}</td>
                    <td>{c.from}</td>
                    <td><span className="badge badge-info">{c.to}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card">
          <div className="card-title" style={{ marginBottom: 8 }}>Notes</div>
          {sortedNotes.length === 0 && <div className="empty" style={{ padding: '1rem' }}>No notes in the feed</div>}
          {sortedNotes.map((n, i) => (
            <div key={i} className="version-item">
              <div style={{ fontSize: 13 }}>{n.text}</div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>{n.date}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-title" style={{ marginBottom: 8 }}>Feed source</div>
        <div className="form-row">
          <label className="label">Feed URL</label>
          <input className="input" value={draft} onChange={(e) => setDraft(e.target.value)} spellCheck={false} />
        </div>
        <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
          <button className="btn btn-primary btn-sm" onClick={() => setUrl(draft)}>Use this URL</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setUrl(defaultMetaUrl())}>Bundled file (updates on deploy)</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setUrl(RAW_GITHUB_URL)}>GitHub raw (updates on commit)</button>
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 10, lineHeight: 1.6 }}>
          There is no official Battlefield 6 meta API, so nothing here is scraped. You (or anyone you trust) edit
          <code> public/meta.json</code> in the repo: set <code>updated</code>, change entries in
          <code> weaponTiers</code> / <code>vehicleTiers</code>, and add lines to <code>notes</code>. The GitHub raw
          option picks up a commit within a few minutes without waiting for a redeploy. Tiers from the feed override the
          built-in ones in Weapons DB and Vehicles.
        </p>
      </div>
    </div>
  );
}
