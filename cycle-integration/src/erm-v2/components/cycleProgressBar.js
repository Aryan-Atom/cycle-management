import React from 'react';

function CycleProgressBar({ rate }) {
  const isFull = rate >= 100;

  return (
    <span className="erm-v2-prog">
      <span className={`erm-v2-prog__bar${isFull ? ' is-full' : ''}`}>
        <i style={{ width: `${Math.min(rate, 100)}%` }} />
      </span>
      <span className="erm-v2-prog__pct">{rate}%</span>
    </span>
  );
}

export default CycleProgressBar;
