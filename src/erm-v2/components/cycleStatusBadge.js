import React from 'react';
import { getStatus, getStatusTone } from '../utils/cycleHelpers.js';

function CycleStatusBadge({ cycle }) {
  const status = getStatus(cycle);
  const tone = getStatusTone(cycle);

  return (
    <span className={`erm-v2-badge erm-v2-badge--${tone}`}>
      {status}
    </span>
  );
}

export default CycleStatusBadge;
