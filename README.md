# BF6 Apex Manager

All-in-one companion tool for **Battlefield 6**.

- Class & loadout editor  
- Full weapons database with meta builds ([bftactics](https://bftactics.com/weapons-database))  
- Sensitivity curve lab (hip / ADS / scoped)  
- Keybind remapper  
- Progress tracker with actionable to-dos  
- **Vehicles** — builds, best settings & keybinds for jets, helis, tanks  
- Profile versioning, rollback, import/export  

Anti-cheat compliant: 100% external. No injection, no memory access, no input interception.

## Live demo

After you deploy (see below):  
`https://YOUR_USERNAME.github.io/bf6-apex-manager/`

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Output is in `dist/`.

## Deploy to GitHub Pages (free hosting)

### 1. Create the repo on GitHub

1. Go to [github.com/new](https://github.com/new)
2. Name it `bf6-apex-manager` (or any name — update paths if different)
3. **Do not** add a README / .gitignore (we already have them)
4. Create repository

### 2. Push this project

```bash
cd bf6-apex-manager
git init
git add .
git commit -m "Initial commit: BF6 Apex Manager"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/bf6-apex-manager.git
git push -u origin main
```

### 3. Enable GitHub Pages

**Option A — GitHub Actions (recommended)**

1. In the repo: **Settings → Pages**
2. Source: **GitHub Actions**
3. Push the workflow below (already included as `.github/workflows/deploy.yml` if present), or create it

**Option B — gh-pages branch**

```bash
npm install -D gh-pages
npm run deploy
```

Then: **Settings → Pages → Source: Deploy from branch → `gh-pages` / root**

### 4. Wait 1–2 minutes

Your site will be at:

`https://YOUR_USERNAME.github.io/bf6-apex-manager/`

## Features overview

| Section | What you get |
|---------|----------------|
| Dashboard | Stats, recent changes, priority tasks |
| Loadouts | Per-class meta loadouts |
| Weapons DB | 67 weapons, tiers, full attachment builds |
| Vehicles | Tank/IFV/AA/Heli/Jet builds + settings + keybinds |
| Sensitivity | Interactive response curves |
| Keybinds | Infantry remapping |
| Progress | Checklist + actionable to-dos |
| Profiles | Version history & rollback, JSON import/export |

## Tech

React 19 + TypeScript + Vite · localStorage · no backend required

## License

MIT — free for personal use.
