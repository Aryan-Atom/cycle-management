import React from 'react';
import { CURRENT_USER, getDepartment } from '../data/mockData.js';
import { getDdayInfo, getStepInfo } from '../utils/cycleHelpers.js';
import CycleStatusBadge from './cycleStatusBadge.js';
import CycleProgressBar from './cycleProgressBar.js';

const COLUMNS = [
  { key: 'product', label: 'Product', width: 124, sortable: true },
  { key: 'no', label: 'Cycle', width: 80, sortable: true, align: 'num' },
  { key: 'name', label: 'Description', sortable: true },
  { key: 'status', label: 'Status', width: 110, sortable: true },
  { key: 'step', label: 'Stage', width: 120, sortable: true },
  { key: 'rate', label: 'Completion', width: 150, sortable: true },
  { key: 'start', label: 'Start date', width: 116, sortable: true },
  { key: 'end', label: 'Due date', width: 160, sortable: true },
  { key: 'clerk', label: 'Coordinator', width: 220, sortable: true },
];

function DueCell({ cycle }) {
  if (!cycle.end) return <span className="erm-v2-cell-none" aria-label="Not set" />;

  const dday = getDdayInfo(cycle);
  const done = cycle.stage === 'Deployed';

  return (
    <span className={`erm-v2-due${done ? ' is-actual' : ' is-plan'}`}>
      {cycle.end}
      {dday && <span className={`erm-v2-dday ${dday.cls}`}>{dday.text}</span>}
    </span>
  );
}

function StepCell({ cycle }) {
  const step = getStepInfo(cycle);
  return (
    <span className={`erm-v2-step${step.isWaiting ? ' is-wait' : ''}`}>
      <span>{step.label}</span>
      {step.isRework && <span className="erm-v2-step__rework">Rework</span>}
    </span>
  );
}

function ClerkCell({ cycle }) {
  const isMe = cycle.clerk === CURRENT_USER.name;
  const dept = getDepartment(cycle.clerk);

  return (
    <span className={`erm-v2-clerk${isMe ? ' is-me' : ''}`}>
      <span>{cycle.clerk}</span>
      {dept && <span className="erm-v2-clerk__dept">{dept}</span>}
    </span>
  );
}

function renderCell(cycle, key) {
  switch (key) {
    case 'product':
      return <span className="erm-v2-prod">{cycle.product}</span>;
    case 'no':
      return <span className="erm-v2-no">Cycle {cycle.no}</span>;
    case 'name':
      return (
        <span className="erm-v2-name">
          <span className="erm-v2-name__text" title={cycle.name}>{cycle.name}</span>
          {cycle._new && <span className="erm-v2-badge erm-v2-badge--primary">New</span>}
        </span>
      );
    case 'status':
      return <CycleStatusBadge cycle={cycle} />;
    case 'step':
      return <StepCell cycle={cycle} />;
    case 'rate':
      return <CycleProgressBar rate={cycle.rate} />;
    case 'start':
      return cycle.start
        ? <span className={`erm-v2-date${cycle.stage !== 'Planned' ? ' is-actual' : ' is-plan'}`}>{cycle.start}</span>
        : <span className="erm-v2-cell-none" />;
    case 'end':
      return <DueCell cycle={cycle} />;
    case 'clerk':
      return <ClerkCell cycle={cycle} />;
    default:
      return null;
  }
}

function CycleTable({ rows, sort, onSortChange, onRowClick }) {
  function handleSort(key) {
    if (sort.key === key) {
      onSortChange({ key, dir: sort.dir === 'asc' ? 'desc' : 'asc' });
    } else {
      onSortChange({ key, dir: 'asc' });
    }
  }

  if (!rows.length) {
    return (
      <div className="erm-v2-empty">
        <p className="erm-v2-empty__title">No cycles match your filters</p>
        <p className="erm-v2-empty__hint">Try changing your filters or search.</p>
      </div>
    );
  }

  return (
    <div className="erm-v2-table-scroll">
      <table className="erm-v2-table">
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                style={{ width: col.width }}
                className={col.sortable ? 'is-sortable' : ''}
                onClick={col.sortable ? () => handleSort(col.key) : undefined}
              >
                {col.label}
                {sort.key === col.key && (
                  <span className="erm-v2-table__sort" aria-hidden="true">
                    {sort.dir === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cycle) => (
            <tr
              key={cycle.id}
              className={cycle._new ? 'is-new' : ''}
              onClick={() => onRowClick(cycle)}
            >
              {COLUMNS.map((col) => (
                <td key={col.key} className={col.align === 'num' ? 'is-num' : ''}>
                  {renderCell(cycle, col.key)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CycleTable;
