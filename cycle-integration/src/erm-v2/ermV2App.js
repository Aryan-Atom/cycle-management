import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ErmV2Layout from './layout/ermV2Layout.js';
import CycleManagementPage from './pages/cycle-management/cycleManagementPage.js';
import CycleDetailPage from './pages/cycle-detail/cycleDetailPage.js';
import CreateCyclePage from './pages/create-cycle/createCyclePage.js';
import { ROUTE_PREFIX } from './data/sideNavV2Data.js';

function parseLocation(path) {
  const [pathname, search = ''] = path.split('?');
  return { pathname, search: search ? `?${search}` : '' };
}

function matchRoute(pathname) {
  if (pathname.startsWith(`${ROUTE_PREFIX}/cycle-detail/`)) {
    const cycleId = decodeURIComponent(pathname.replace(`${ROUTE_PREFIX}/cycle-detail/`, ''));
    return { name: 'cycle-detail', cycleId };
  }
  if (pathname.startsWith(`${ROUTE_PREFIX}/create-cycle`)) return { name: 'create-cycle' };
  if (pathname.startsWith(`${ROUTE_PREFIX}/permissions`)) return { name: 'permissions' };
  if (pathname.startsWith(`${ROUTE_PREFIX}/product-roadmap`)) return { name: 'product-roadmap' };
  return { name: 'cycle-management' };
}

function pageIdForRoute(routeName) {
  switch (routeName) {
    case 'cycle-detail':
      return 'cycle-detail';
    case 'create-cycle':
      return 'create';
    case 'permissions':
      return 'permissions';
    default:
      return 'cycles';
  }
}

function StubPage({ title, description }) {
  return (
    <div className="cyc-wrap">
      <div className="cyc-phead">
        <div className="cyc-phead__main">
          <h1 className="cyc-phead__title font-heading-lg">{title}</h1>
          <p className="cyc-phead__sub">{description}</p>
        </div>
      </div>
    </div>
  );
}

function ErmV2App({ initialPath = `${ROUTE_PREFIX}/cycle-management` }) {
  const [location, setLocation] = useState(initialPath);
  const { pathname, search } = useMemo(() => parseLocation(location), [location]);
  const route = useMemo(() => matchRoute(pathname), [pathname]);

  useEffect(() => {
    document.body.setAttribute('data-page', pageIdForRoute(route.name));
    document.body.classList.remove('snav-off');
    return () => {
      document.body.removeAttribute('data-page');
    };
  }, [route.name]);

  const navigate = useCallback((path) => setLocation(path), []);
  const openCycle = useCallback((cycleId) => {
    navigate(`${ROUTE_PREFIX}/cycle-detail/${encodeURIComponent(cycleId)}`);
  }, [navigate]);

  let content;
  switch (route.name) {
    case 'cycle-detail':
      content = <CycleDetailPage cycleId={route.cycleId} onNavigate={navigate} />;
      break;
    case 'create-cycle':
      content = <CreateCyclePage onNavigate={navigate} />;
      break;
    case 'permissions':
      content = (
        <StubPage
          title="Permission Management"
          description="Grant and revoke permissions by product and process."
        />
      );
      break;
    case 'product-roadmap':
      content = (
        <StubPage
          title="Product Roadmap"
          description="Link this nav item to your existing product roadmap screen."
        />
      );
      break;
    default:
      content = <CycleManagementPage onNavigate={navigate} onOpenCycle={openCycle} />;
  }

  return (
    <ErmV2Layout pathname={pathname} search={search} onNavigate={navigate}>
      {content}
    </ErmV2Layout>
  );
}

export default ErmV2App;
