/**
 * Example: wire erm-v2 into react-router-dom (no office top nav on this branch).
 */

import { Route, Routes } from 'react-router-dom';
import { ErmV2Routes } from '../src/erm-v2/routes.js';

// Inside your app router:
export function OfficeRoutes() {
  return (
    <Routes>
      {/* Other office routes… */}

      {/* Equipment Roadmap — self-contained shell (module rail + sidenav) */}
      <Route path="/erm-v2/*" element={<ErmV2Routes />} />
    </Routes>
  );
}

/**
 * Alternative: cycle list only with your own routing
 */
import { useLocation, useNavigate } from 'react-router-dom';
import ErmV2Layout from '../src/erm-v2/layout/ermV2Layout.js';
import CycleManagementPage from '../src/erm-v2/pages/cycle-management/cycleManagementPage.js';

export function CycleManagementOnly() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  function handleNavigate(path) {
    navigate(path);
  }

  function openCycle(cycleId) {
    navigate(`/erm-v2/cycle-detail/${encodeURIComponent(cycleId)}`);
  }

  return (
    <ErmV2Layout pathname={pathname} search={search} onNavigate={handleNavigate}>
      <CycleManagementPage onNavigate={handleNavigate} onOpenCycle={openCycle} />
    </ErmV2Layout>
  );
}
