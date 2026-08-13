import React from 'react';
import { resolveActiveKey } from '../data/sideNavV2Data.js';
import ModuleRail from '../components/moduleRail.js';
import SideNavV2 from '../components/sideNavV2.js';

function ErmV2Layout({ pathname, search, children, onNavigate }) {
  const activeKey = resolveActiveKey(pathname, search);

  function handleModuleSelect(key) {
    if (key === 'home') onNavigate('/erm-v2/cycle-management');
  }

  return (
    <div className="app">
      <ModuleRail activeKey="roadmap" onSelect={handleModuleSelect} />
      <SideNavV2 activeKey={activeKey} onNavigate={onNavigate} />
      <div className="main">
        <main className="scroll">{children}</main>
      </div>
    </div>
  );
}

export default ErmV2Layout;
