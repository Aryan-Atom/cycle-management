import React from 'react';
import { getFilterOptions } from '../data/mockData.js';

function CycleFilterPanel({ open, productFilters, statusFilters, onToggleProduct, onToggleStatus, onClear }) {
  if (!open) return null;

  const filters = getFilterOptions();
  const totalActive = productFilters.length + statusFilters.length;

  return (
    <div className="erm-v2-filter__panel">
      {filters.map((group) => {
        const selected = group.key === 'product' ? productFilters : statusFilters;
        const toggle = group.key === 'product' ? onToggleProduct : onToggleStatus;

        return (
          <div className="erm-v2-filter__group" key={group.key}>
            <span className="erm-v2-filter__group-label">{group.label}</span>
            <div className="erm-v2-chip-group">
              <button
                type="button"
                className={`erm-v2-chip${selected.length === 0 ? ' is-selected' : ''}`}
                onClick={() => toggle('__all')}
              >
                All
              </button>
              {group.options.map((opt) => {
                const isOn = selected.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    className={`erm-v2-chip${isOn ? ' is-selected' : ''}`}
                    onClick={() => toggle(opt)}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {totalActive > 0 && (
        <button type="button" className="erm-v2-btn erm-v2-btn--ghost erm-v2-filter__clear" onClick={onClear}>
          Reset filters
        </button>
      )}
    </div>
  );
}

export default CycleFilterPanel;
