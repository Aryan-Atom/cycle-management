import React, { useState } from 'react';
import { Tooltip } from '../../design-system/eds.js';
import { MODULE_TITLE, NAV_SECTIONS } from '../data/sideNavV2Data.js';

function SideNavV2({ activeKey, onNavigate }) {
  const [collapsed, setCollapsed] = useState(false);

  function collapse() {
    setCollapsed(true);
    document.body.classList.add('snav-off');
  }

  function expand() {
    setCollapsed(false);
    document.body.classList.remove('snav-off');
  }

  function navItem(label, path, isActive) {
    return (
      <button
        key={label}
        type="button"
        className={`snav-item${isActive ? ' active' : ''}`}
        aria-current={isActive ? 'page' : undefined}
        onClick={() => onNavigate(path)}
      >
        <span>{label}</span>
      </button>
    );
  }

  return (
    <>
      {collapsed ? (
        <Tooltip
          label="Expand side menu"
          position="right"
          className="snav-reopen-anchor"
          style={{ top: '68px', left: '84px', zIndex: 80 }}
        >
          <button
            type="button"
            className="snav-reopen"
            onClick={expand}
            aria-label="Expand side menu"
          >
            <svg className="i16" aria-hidden="true">
              <use href="#i-sidebar-expand" />
            </svg>
          </button>
        </Tooltip>
      ) : null}

      <aside
        className={`snav${collapsed ? ' is-collapsed' : ''}`}
        id="snav"
        aria-label={MODULE_TITLE}
      >
        <div className="snav-head">
          <span className="snav-head__title">{MODULE_TITLE}</span>
          <Tooltip label="Collapse side menu" position="left">
            <button
              type="button"
              className="ic-btn snav-toggle"
              onClick={collapse}
              aria-label="Collapse side menu"
            >
              <svg className="i16" aria-hidden="true">
                <use href="#i-sidebar-collapse" />
              </svg>
            </button>
          </Tooltip>
        </div>

        <div id="snavBody" className="snav-body">
          {NAV_SECTIONS.map((section) => (
            <div className="snav-section" key={section.label}>
              <span className="snav-label">{section.label}</span>
              {section.items.map((item) =>
                navItem(item.label, item.path, item.key === activeKey),
              )}
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}

export default SideNavV2;
