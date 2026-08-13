# ELM — Vite React App

Exact UI/functionality port of `ml.html` into a maintainable Vite + React project.

## Quick start

```bash
cd elm-app
npm install
npm run dev
```

Open the URL Vite prints (default `http://localhost:5173`). Hash routes drive the SPA (e.g. `#/home`, `#/cycles`).

## Project structure

```
elm-app/
├── index.html
├── public/fonts/PretendardVariable.ttf
└── src/
    ├── main.jsx                 # entry
    ├── react-globals.js         # window.React / ReactDOM bridge
    ├── bootstrap.js             # ordered module load (parity with ml.html)
    ├── design-system/
    │   ├── eds.js               # EDS registry (window.EDS)
    │   ├── icons.js             # SVG sprite
    │   ├── components/          # Badge, Button, DataTable, … (reusable)
    │   └── …
    ├── shell/                   # SPA router, TopBar, ModuleRail
    ├── data/                    # static demo data stores
    ├── components/              # shared app widgets (UnitSelect, SpecInput, …)
    ├── pages/                   # one folder per route screen
    ├── demo/                    # prototype demo guide dock
    └── styles/
        ├── eds/                 # design tokens + component CSS
        ├── shell/
        ├── pages/               # route-scoped CSS
        └── components/
```

## Routes

| Hash | Screen |
|------|--------|
| `#/home` | Home |
| `#/cycles` | Cycle management |
| `#/cycle-detail` | Cycle detail |
| `#/permissions` | Permissions (admin) |
| `#/my-permissions` | My permissions |
| `#/create` | Open new cycle |
| `#/project` | Project module |
| `#/product-roadmap` | Equipment / process roadmap |

Use the floating **데모** dock to switch roles (Coordinator / Member / Author) and run scenario actions.

## Architecture notes

- **EDS** components live under `src/design-system/components/*` and are re-exported from `eds.js`.
- **Pages** register with `ELMSPA.register('<id>', mountFn)` in `shell/spa.js` (hash router).
- **Shell** (`TopBar`, `ModuleRail`) is shared via `window.ELMShell`.
- Static data (`ELMCycles`, `ELMRoadmap`, `ELMPermStore`, `ELMGnb`) stays in `src/data/`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview production build |
