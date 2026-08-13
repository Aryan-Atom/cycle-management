/**
 * React Router route definitions for erm-v2.
 * Requires: react-router-dom v6+
 *
 *   import { ErmV2Routes } from './erm-v2/routes.js';
 *   <Route path="/erm-v2/*" element={<ErmV2Routes />} />
 */

import React from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import ErmV2Layout from './layout/ermV2Layout.js';
import CycleManagementPage from './pages/cycle-management/cycleManagementPage.js';
import CycleDetailPage from './pages/cycle-detail/cycleDetailPage.js';
import CreateCyclePage from './pages/create-cycle/createCyclePage.js';

function PermissionsStub() {
  return (
    <div className="cyc-wrap">
      <div className="cyc-phead">
        <div className="cyc-phead__main">
          <h1 className="cyc-phead__title font-heading-lg">Permission Management</h1>
          <p className="cyc-phead__sub">Replace with your permissions module.</p>
        </div>
      </div>
    </div>
  );
}

function ProductRoadmapStub() {
  return (
    <div className="cyc-wrap">
      <div className="cyc-phead">
        <div className="cyc-phead__main">
          <h1 className="cyc-phead__title font-heading-lg">Product Roadmap</h1>
          <p className="cyc-phead__sub">Replace with your product roadmap module.</p>
        </div>
      </div>
    </div>
  );
}

function CycleDetailRoute() {
  const { cycleId } = useParams();
  const navigate = useNavigate();

  return (
    <CycleDetailPage
      cycleId={decodeURIComponent(cycleId)}
      onNavigate={(path) => navigate(path.replace('/erm-v2', '') || '.')}
    />
  );
}

function ErmV2RoutesInner() {
  const location = useLocation();
  const navigate = useNavigate();

  function handleNavigate(path) {
    const relative = path.replace(/^\/erm-v2/, '') || '/cycle-management';
    navigate(relative);
  }

  function openCycle(cycleId) {
    navigate(`cycle-detail/${encodeURIComponent(cycleId)}`);
  }

  return (
    <ErmV2Layout
      pathname={location.pathname}
      search={location.search}
      onNavigate={handleNavigate}
    >
      <Routes>
        <Route index element={<Navigate to="cycle-management" replace />} />
        <Route
          path="cycle-management"
          element={<CycleManagementPage onNavigate={handleNavigate} onOpenCycle={openCycle} />}
        />
        <Route path="cycle-detail/:cycleId" element={<CycleDetailRoute />} />
        <Route path="create-cycle" element={<CreateCyclePage onNavigate={handleNavigate} />} />
        <Route path="permissions" element={<PermissionsStub />} />
        <Route path="product-roadmap" element={<ProductRoadmapStub />} />
        <Route path="*" element={<Navigate to="cycle-management" replace />} />
      </Routes>
    </ErmV2Layout>
  );
}

function ErmV2Routes() {
  return <ErmV2RoutesInner />;
}

export { ErmV2Routes };
