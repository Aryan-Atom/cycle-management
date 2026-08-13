import React from 'react';
import CycleFilterPanel from './cycleFilterPanel.js';

function CycleToolbar({
  query,
  onQueryChange,
  mineOnly,
  onMineToggle,
  filterOpen,
  onFilterToggle,
  productFilters,
  statusFilters,
  onToggleProduct,
  onToggleStatus,
  onClearFilters,
  onCreateClick,
}) {
  const totalActive = productFilters.length + statusFilters.length;
  const pills = [];

  productFilters.forEach((v) => {
    pills.push({ key: `product-${v}`, label: 'Product', value: v, group: 'product' });
  });
  statusFilters.forEach((v) => {
    pills.push({ key: `status-${v}`, label: 'Status', value: v, group: 'status' });
  });

  return (
    <div className="erm-v2-toolbar">
      <div className="erm-v2-toolbar__left">
        <div className="erm-v2-search">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M7 12a5 5 0 100-10 5 5 0 000 10zm8 1.5l-3-3" stroke="currentColor" fill="none" strokeWidth="1.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search product · cycle · coordinator"
            aria-label="Search cycles"
          />
        </div>

        <button
          type="button"
          className={`erm-v2-chip erm-v2-chip--toggle${mineOnly ? ' is-selected' : ''}`}
          aria-pressed={mineOnly}
          onClick={() => onMineToggle(!mineOnly)}
        >
          My cycles only
        </button>

        <div className={`erm-v2-filter${filterOpen ? ' is-open' : ''}`}>
          <button
            type="button"
            className={`erm-v2-btn erm-v2-btn--secondary${filterOpen || totalActive ? ' is-active' : ''}`}
            aria-haspopup="true"
            aria-expanded={filterOpen}
            onClick={() => onFilterToggle(!filterOpen)}
          >
            Filter
            {totalActive > 0 && <span className="erm-v2-filter__count">{totalActive}</span>}
          </button>
          <CycleFilterPanel
            open={filterOpen}
            productFilters={productFilters}
            statusFilters={statusFilters}
            onToggleProduct={onToggleProduct}
            onToggleStatus={onToggleStatus}
            onClear={onClearFilters}
          />
        </div>

        {totalActive > 0 && (
          <button type="button" className="erm-v2-btn erm-v2-btn--ghost" onClick={onClearFilters}>
            Reset
          </button>
        )}

        {pills.length > 0 && (
          <div className="erm-v2-pills">
            {pills.map((pill) => (
              <span className="erm-v2-pill" key={pill.key}>
                <span className="erm-v2-pill__label">{pill.label}</span>
                {pill.value}
                <button
                  type="button"
                  aria-label={`Remove ${pill.label} ${pill.value}`}
                  onClick={() => (pill.group === 'product' ? onToggleProduct(pill.value) : onToggleStatus(pill.value))}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="erm-v2-toolbar__right">
        <button type="button" className="erm-v2-btn erm-v2-btn--primary" onClick={onCreateClick}>
          Open new cycle
        </button>
      </div>
    </div>
  );
}

export default CycleToolbar;
