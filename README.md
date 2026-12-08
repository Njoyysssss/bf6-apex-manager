# BF6 Apex Manager

A modern all-in-one companion tool for Battlefield 6 players.

**Live site:** https://njoyysssss.github.io/bf6-apex-manager/

## Features

### Loadouts & Weapons
- Class loadout builder
- Full weapon database
- Meta attachment recommendations
- Weapon tier lists
- Build management

### Meta Feed
- Tier changes and notes loaded from a JSON file you control (`public/meta.json`)
- Checked on load, every 15 minutes, and when you return to the tab
- Feed tiers override the built-in ones in Weapons DB and Vehicles
- Shows what changed compared to the built-in data, with a nav indicator for new updates

### Vehicle Hub
- Tank builds
- IFV builds
- Anti-Air setups
- Helicopter configurations
- Jet configurations
- Vehicle keybind recommendations
- Tuning presets: named presets for Ground, Jet and Helicopter, an "in use" marker per type, starter presets, copy as text

### Settings Optimizer
- Sensitivity tuning
- ADS multipliers
- Scoped sensitivity calculator
- Response curve testing

### Recoil Charts
- Model a spray pattern with sliders, or paste positions you measured in the training range
- Spray path, vertical climb and horizontal drift charts
- Counter-pull table per shot, copy as CSV
- Save patterns to a profile and overlay two patterns to compare

Units are whatever you measure in. The app ships no official BF6 recoil data.

### Profile Management
- Import / Export profiles
- Backup & restore configs
- Version history
- Rollback support
- Compare two profiles side by side: overview, sensitivity curves, loadouts, keybinds

### Cloud Sync
- Syncs profiles through a private GitHub Gist on your own account
- Sync (merge by profile), Push (overwrite cloud) or Pull (overwrite local)
- Optional passphrase: data is encrypted in your browser (AES-GCM) before upload
- Version history stays on each device and is not uploaded

### Themes
- Six presets, including a light theme
- Custom accent colour, corner radius and text size
- Export / import a theme

### Progress Tracker
- Goals and milestones
- Unlock tracking
- Task management
- Build planning

## Safety

BF6 Apex Manager is completely external and does **not**:

- Inject into the game
- Modify memory
- Automate gameplay
- Intercept input

Designed to remain anti-cheat compliant.

---

## Tech Stack

- React 19
- TypeScript
- Vite
- LocalStorage
- GitHub Pages

No backend required. Data lives in your browser. The only network requests are the meta feed file and, if you turn it on, the GitHub API for Cloud Sync.

---

## Installation

```bash
git clone https://github.com/Njoyysssss/bf6-apex-manager.git
cd bf6-apex-manager
```

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

---

## Build

```bash
npm run build
```

Output files are generated in:

```text
dist/
```

---

## Deployment

### GitHub Pages

1. Open Repository Settings
2. Select Pages
3. Choose **GitHub Actions** as Source
4. Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and deploys the site.

Your site will be available at:

```text
https://njoyysssss.github.io/bf6-apex-manager/
```

Use only the workflow for deploying. Do not also add a second Pages workflow (such as GitHub's default "static" one) or run `npm run deploy`, because a workflow that uploads the repo without building it produces a blank page.

---

## Updating the meta feed

The feed is `public/meta.json`:

```json
{
  "schema": 1,
  "updated": "2026-12-07",
  "patch": "",
  "source": "Where the changes came from",
  "weaponTiers": { "SOR-556 MK2": "S" },
  "vehicleTiers": { "Main Battle Tank": "S" },
  "notes": [{ "date": "2026-12-07", "text": "Short note shown on the Meta Feed screen" }]
}
```

1. Edit the file (the GitHub web editor works).
2. Change `updated`, adjust tiers (`S`, `A`, `B`, `C` or `D`), and add notes. Names must match the weapon or vehicle names in the app.
3. Commit to `main`.

By default the app reads the copy deployed with the site, so it updates when the workflow finishes. To pick up commits within a few minutes without waiting for a deploy, open **Meta Feed** and choose **GitHub raw**, or paste any URL that serves the same JSON.

There is no official BF6 meta API and nothing is scraped, so the feed is only as current as the file.

---

## Setting up Cloud Sync

1. Create a GitHub token with **only the `gist` scope**: https://github.com/settings/tokens/new?scopes=gist
2. Open **Settings → Cloud Sync**, paste the token and connect.
3. Enter a passphrase to encrypt your data (recommended), then press **Sync**.

Notes:

- The token is stored in your browser's local storage. Don't connect on a shared computer.
- A secret gist is unlisted, not access-controlled. Anyone with the link can read an unencrypted one.
- The passphrase is kept in memory for the session only. If you lose it, the encrypted cloud copy can't be recovered.
- Sync merges by profile and keeps whichever copy changed most recently. Deletions don't propagate through a merge, so use Push or Pull to make one side authoritative.

---

## Roadmap

- [x] Live BF6 meta updates
- [x] Advanced recoil charts
- [x] Cross-profile comparison
- [x] Vehicle tuning presets
- [x] Theme customization
- [x] Cloud profile sync

---

## License

MIT License

---

Made for the Battlefield community.
