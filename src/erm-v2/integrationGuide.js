/**
 * Integration guide for erm-v2
 *
 * FOLDER STRUCTURE
 * ─────────────────
 * src/erm-v2/
 *   data/
 *     mockData.js          — cycle data (module.exports)
 *     sideNavV2Data.js     — side nav config (module.exports)
 *   utils/
 *     cycleHelpers.js      — pure filter/sort helpers (module.exports)
 *   components/
 *     sideNavV2.js         — side navigation (maps sideNavV2Data)
 *     cycleTable.js        — data table
 *     cycleToolbar.js      — search, filters, create button
 *     ...
 *   pages/
 *     cycle-management/    — list page
 *     cycle-detail/        — detail page
 *     create-cycle/        — create form
 *   layout/
 *     ermV2Layout.js       — layout WITHOUT top nav
 *   styles/
 *     index.js             — style entry (import this once)
 *     eds.js               — EDS tokens & components
 *     shell/layout.css     — no-topbar shell layout
 *     pages/index.js       — route-scoped page CSS
 *     overrides/fixes.css  — erm-v2-only tweaks
 *   ermV2App.js            — standalone app (internal router)
 *   routes.js              — react-router integration
 *   index.js               — public exports
 *
 * OPTION A — Standalone (no react-router)
 * ───────────────────────────────────────
 *   npm run dev:erm-v2
 *
 *   Loads .env.erm-v2 (VITE_ERM_V2=true) and boots only erm-v2 via src/main.jsx.
 *   Open http://localhost:5174/ (stop other dev servers if port is taken).
 *
 * OPTION B — With react-router-dom (your office app)
 * ───────────────────────────────────────────────────
 *   import { ErmV2Routes } from './erm-v2/routes.js';
 *   import './erm-v2/styles/index.js';
 *
 *   // In authentication.js — NO top nav for erm-v2 routes:
 *   <Route path="/erm-v2/*" element={<ErmV2Routes />} />
 *
 * CUSTOMIZATION
 * ─────────────
 * 1. Edit sideNavV2Data.js to add/remove nav items
 * 2. Replace mockData.js functions with API calls
 * 3. Swap stub pages in routes.js for your existing modules
 *
 * DATA FILES (mockData.js, sideNavV2Data.js)
 * ───────────────────────────────────────────
 * Use ESM export in this Vite repo. When pasting into office app with
 * module.exports convention, add at the bottom of each data file:
 *   module.exports = mockData;
 */

export {};
