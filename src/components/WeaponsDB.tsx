import { useState, useMemo } from 'react';
import type { MetaApi } from '../meta';
import {
  WEAPONS_DATABASE,
  WEAPON_CATEGORIES,
  type WeaponBuild,
  type WeaponCategory,
  type WeaponTier,
} from '../weaponsDatabase';

const TIER_COLORS: Record<WeaponTier, string> = {
  S: 'var(--accent)',
  A: '#2a9d8f',
  B: '#e9c46a',
  C: '#8b93a7',
  D: '#5c657a',
};

export function WeaponsDB({ meta }: { meta: MetaApi }) {
  const [category, setCategory] = useState<WeaponCategory | 'All'>('All');
  const [tierFilter, setTierFilter] = useState<WeaponTier | 'All'>('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<WeaponBuild | null>(null);

  const weapons = useMemo(
    () => WEAPONS_DATABASE.map((w) => ({ ...w, tier: meta.weaponTier(w.name, w.tier) })),
    [meta]
  );

  const filtered = useMemo(() => {
    return weapons.filter((w) => {
      if (category !== 'All' && w.category !== category) return false;
      if (tierFilter !== 'All' && w.tier !== tierFilter) return false;
      if (search && !w.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    }).sort((a, b) => {
      const tierOrder = { S: 0, A: 1, B: 2, C: 3, D: 4 };
      return tierOrder[a.tier] - tierOrder[b.tier] || a.name.localeCompare(b.name);
    });
  }, [weapons, category, tierFilter, search]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 600 }}>Weapons Database</h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Best builds from bftactics.com · Built-in data 11-11-2026{meta.feed ? ` · Tiers from meta feed ${meta.feed.updated}` : ''} · {WEAPONS_DATABASE.length} weapons
          </p>
        </div>
        <input
          className="input"
          style={{ maxWidth: 240 }}
          placeholder="Search weapon..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="tabs" style={{ flexWrap: 'wrap' }}>
        <button className={`tab ${category === 'All' ? 'active' : ''}`} onClick={() => setCategory('All')}>
          All
        </button>
        {WEAPON_CATEGORIES.map((c) => (
          <button key={c} className={`tab ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
        {(['All', 'S', 'A', 'B', 'C'] as const).map((t) => (
          <button
            key={t}
            className={`btn btn-sm ${tierFilter === t ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTierFilter(t)}
          >
            {t === 'All' ? 'All Tiers' : `Tier ${t}`}
          </button>
        ))}
        <span style={{ fontSize: 12, color: 'var(--text-dim)', alignSelf: 'center', marginLeft: 8 }}>
          {filtered.length} shown
        </span>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card" style={{ padding: 0, maxHeight: '65vh', overflowY: 'auto' }}>
          <table className="table">
            <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-panel)', zIndex: 1 }}>
              <tr>
                <th style={{ width: 48 }}>Tier</th>
                <th>Weapon</th>
                <th>Category</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((w) => (
                <tr
                  key={w.name}
                  onClick={() => setSelected(w)}
                  style={{
                    cursor: 'pointer',
                    background: selected?.name === w.name ? 'var(--accent-dim)' : undefined,
                  }}
                >
                  <td>
                    <span
                      className="badge"
                      style={{
                        background: `color-mix(in srgb, ${TIER_COLORS[w.tier]} 15%, transparent)`,
                        color: TIER_COLORS[w.tier],
                        fontWeight: 700,
                      }}
                    >
                      {w.tier}
                    </span>
                  </td>
                  <td style={{ fontWeight: 500 }}>{w.name}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{w.category}</td>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{w.points || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty">No weapons match</div>}
        </div>

        <div className="card">
          {selected ? (
            <>
              <div className="card-header">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      className="badge"
                      style={{
                        background: `color-mix(in srgb, ${TIER_COLORS[selected.tier]} 15%, transparent)`,
                        color: TIER_COLORS[selected.tier],
                        fontWeight: 700,
                      }}
                    >
                      {selected.tier}
                    </span>
                    <strong style={{ fontSize: 16 }}>{selected.name}</strong>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    {selected.category} · {selected.points || '—'} pts
                  </div>
                </div>
              </div>

              <div className="card-title" style={{ marginBottom: 10 }}>Best Build Attachments</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {Object.entries(selected.attachments).map(([slot, att]) => (
                  <div
                    key={slot}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '6px 10px',
                      background: 'var(--bg-elevated)',
                      borderRadius: 4,
                      border: '1px solid var(--border)',
                    }}
                  >
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {slot}
                    </span>
                    <span style={{ fontWeight: 500, fontSize: 13 }}>{att}</span>
                  </div>
                ))}
              </div>

              {selected.notes && (
                <p style={{ marginTop: 12, fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  {selected.notes}
                </p>
              )}

              <div
                style={{
                  marginTop: 16,
                  padding: 12,
                  background: 'var(--accent-dim)',
                  borderRadius: 6,
                  fontSize: 12,
                  color: 'var(--text-muted)',
                }}
              >
                Copy these attachments into the in-game gunsmith. If an attachment is locked, pick the closest
                available option that provides the same stat (recoil, velocity, ADS speed, etc.).
              </div>
            </>
          ) : (
            <div className="empty">
              Select a weapon from the list to view its best build
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
