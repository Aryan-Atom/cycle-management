/**
 * erm-v2 style entry — import once from mainErmV2.jsx or your integration bootstrap.
 *
 * Structure:
 *   eds.js              — EDS tokens & components (re-uses src/styles/eds)
 *   shell/layout.css    — erm-v2 shell (no top nav)
 *   pages/index.js      — route-scoped page CSS (cycles, detail, create, permissions)
 *   overrides/fixes.css — erm-v2-only tweaks
 */

import './eds.js';
import './shell/layout.css';
import './pages/index.js';
import './overrides/fixes.css';
