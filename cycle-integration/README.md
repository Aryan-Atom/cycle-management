# Cycle Integration Package

Self-contained bundle for integrating **Equipment Roadmap** sidenav + **Cycle Management** into the office Vite app.

## Contents

Copy everything under `src/` into your office project's `src/` folder:

```
cycle-integration/src/
├── erm-v2/           Module rail, sidenav, cycle pages, data, styles entry
├── design-system/    EDS React components (DataTable, GNB, Button, …)
└── styles/           Shared CSS tokens + page styles (used by erm-v2/styles)
```

## Quick install

1. **Copy folders** (merge into your app):

   ```
   cycle-integration/src/erm-v2        →  your-app/src/erm-v2
   cycle-integration/src/design-system   →  your-app/src/design-system
   cycle-integration/src/styles          →  your-app/src/styles
   ```

   If your office app already has `design-system/` or `styles/`, merge carefully or skip duplicates if identical.

2. **Bootstrap once** in your app entry (e.g. `main.jsx`):

   ```javascript
   import './erm-v2/styles/index.js';
   import './design-system/eds.js';
   import './design-system/icons.js';
   import './design-system/popover-positioner.js';
   import './design-system/datepicker-kbd.js';
   ```

3. **Add route** (react-router-dom v6+) — **no office top nav** on this branch:

   ```javascript
   import { ErmV2Routes } from './erm-v2/routes.js';

   <Route path="/erm-v2/*" element={<ErmV2Routes />} />
   ```

   See `examples/router.example.jsx` for a full snippet.

4. **Vite: JSX in `.js` files** — erm-v2 uses `.js` with JSX. Add the plugin from `examples/vite-erm-v2-jsx.plugin.js` to your `vite.config.js`.

## Routes

| Path | Screen |
|------|--------|
| `/erm-v2/cycle-management` | Cycle list |
| `/erm-v2/cycle-detail/:cycleId` | Cycle detail |
| `/erm-v2/create-cycle` | Open new cycle |
| `/erm-v2/permissions` | Stub — replace in `routes.js` |
| `/erm-v2/product-roadmap?p=…` | Stub — replace in `routes.js` |

## Customize

| Task | File |
|------|------|
| Sidenav items / URLs | `src/erm-v2/data/sideNavV2Data.js` |
| Module rail items | `src/erm-v2/data/moduleRailData.js` |
| Cycle list data | `src/erm-v2/data/mockData.js` |
| Detail processes / workflow dates | `src/erm-v2/data/detailMockData.js` |
| Filter / sort logic | `src/erm-v2/utils/cycleHelpers.js` |

Replace `getAllCycles()`, `getCycleById()`, etc. in `mockData.js` with your API calls. Keep the same function signatures.

## Layout (no top nav)

```
.app
├── ModuleRail     (dark blue module icons)
├── SideNavV2      (Equipment Roadmap secondary nav)
└── .main > .scroll > { page content }
```

## Standalone test (optional)

From the ELM repo root you can still run `npm run dev:erm-v2` without using this folder — it uses the same source under `src/`. This package is a **snapshot for copy-paste** into the office repo.

## Dependencies

- React 18+
- react-router-dom 6+ (for `ErmV2Routes`)
- Vite with `@vitejs/plugin-react`

No `window.*` globals required in erm-v2 code.
