# BF6 Apex Manager

A modern all-in-one companion tool for Battlefield 6 players.

## Features

### Loadouts & Weapons
- Class loadout builder
- Full weapon database
- Meta attachment recommendations
- Weapon tier lists
- Build management

### Vehicle Hub
- Tank builds
- IFV builds
- Anti-Air setups
- Helicopter configurations
- Jet configurations
- Vehicle keybind recommendations

### Settings Optimizer
- Sensitivity tuning
- ADS multipliers
- Scoped sensitivity calculator
- Response curve testing

### Profile Management
- Import / Export profiles
- Backup & restore configs
- Version history
- Rollback support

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

No backend required.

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
3. Choose GitHub Actions as Source
4. Deploy

Your site will be available at:

```text
https://YOUR_USERNAME.github.io/bf6-apex-manager/
```

---

## Roadmap

- [ ] Live BF6 meta updates
- [ ] Advanced recoil charts
- [ ] Cross-profile comparison
- [ ] Vehicle tuning presets
- [ ] Theme customization
- [ ] Cloud profile sync

---

## License

MIT License

---

Made for the Battlefield community.

## v0.2.0 additions

- **Meta Feed**: tier changes and notes loaded from `public/meta.json` (or any URL). Edit the file, commit, done.
- **Recoil Charts**: model or paste measured spray patterns; path, climb and drift charts, counter-pull table, overlay compare.
- **Compare**: two profiles side by side (overview, sensitivity curves, loadouts, keybinds).
- **Vehicle Tuning Presets**: named presets per Ground / Jet / Helicopter, with an "in use" marker.
- **Themes**: presets, custom accent, corner radius, text size (Settings).
- **Cloud Sync**: private GitHub Gist, optional passphrase encryption (Settings).
