import React from 'react';
import { GNB } from '../../design-system/eds.js';
import { MODULE_RAIL_ITEMS } from '../data/moduleRailData.js';

function ModuleRail({ activeKey = 'roadmap', onSelect }) {
  return (
    <GNB
      className="is-modulerail"
      activeKey={activeKey}
      items={MODULE_RAIL_ITEMS}
      utilities={[]}
      onSelect={(key) => {
        if (key === 'project') return;
        onSelect?.(key);
      }}
    />
  );
}

export default ModuleRail;
