/**
 * erm-v2 public exports
 *
 * ── Quick start (standalone, no react-router) ──
 *   import ErmV2App from './erm-v2';
 *   import './erm-v2/styles/index.js';
 *   root.render(<ErmV2App />);
 *
 * ── Integration with react-router-dom ──
 *   import { ErmV2Routes } from './erm-v2/routes.js';
 *   import './erm-v2/styles/index.js';
 *   <Route path="/erm-v2/*" element={<ErmV2Routes />} />
 *
 * ── Data files (module.exports) ──
 *   import { NAV_SECTIONS } from './erm-v2/data/sideNavV2Data.js';
 *   import { getAllCycles } from './erm-v2/data/mockData.js';
 */

export { default } from './ermV2App.js';
export { default as ErmV2App } from './ermV2App.js';
export { ErmV2Routes } from './routes.js';
export { default as ErmV2Layout } from './layout/ermV2Layout.js';
export { default as SideNavV2 } from './components/sideNavV2.js';
export { default as CycleManagementPage } from './pages/cycle-management/cycleManagementPage.js';
export { default as CycleDetailPage } from './pages/cycle-detail/cycleDetailPage.js';
export { default as CreateCyclePage } from './pages/create-cycle/createCyclePage.js';
