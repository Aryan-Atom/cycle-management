/**
 * Build process summary counts from item sets.
 */
function kindCounts(proc) {
  const ks = {
    신규: { done: 0, total: 0 },
    수정: { done: 0, total: 0 },
    제외: { done: 0, total: 0 },
  };
  proc.sets.forEach((s) => {
    s.items.forEach((it) => {
      if (!ks[it.kind]) return;
      ks[it.kind].total += 1;
      if (it.done) ks[it.kind].done += 1;
    });
  });
  return ks;
}

function tallyItems(proc) {
  let done = 0;
  let total = 0;
  proc.sets.forEach((s) => {
    s.items.forEach((it) => {
      total += 1;
      if (it.done) done += 1;
    });
  });
  return { done, total, wip: total - done };
}

function enrichProcess(proc) {
  const ks = kindCounts(proc);
  const t = tallyItems(proc);
  const full = t.total > 0 && t.done === t.total;
  return {
    ...proc,
    newCount: ks.신규,
    correction: ks.수정,
    exception: ks.제외,
    done: t.done,
    total: t.total,
    status: full ? 'Closing' : 'In Progress',
  };
}

/** Process → category → items (Process A-1 … A-5) */
const DETAIL_PROCESSES_RAW = [
  {
    name: 'Process A-1',
    lead: 'Kang Dohyun Pro',
    sets: [
      {
        type: 'Equipment',
        items: [
          { name: 'Auto winder #3', kind: '신규', done: true },
          { name: 'Winding tension controller', kind: '수정', done: true },
          { name: 'Bobbin feed unit', kind: '수정', done: true },
        ],
      },
      {
        type: 'Element tech',
        items: [
          { name: 'Winding pattern algorithm', kind: '신규', done: true },
          { name: 'Tension profile optimization', kind: '수정', done: true },
        ],
      },
    ],
  },
  {
    name: 'Process A-2',
    lead: 'Kim Doyoon Pro',
    sets: [
      {
        type: 'Equipment',
        items: [
          { name: 'Core press #2', kind: '수정', done: true },
          { name: 'Sphere forming machine', kind: '제외', done: true },
        ],
      },
      {
        type: 'Element tech',
        items: [{ name: 'Magnetic powder mix ratio', kind: '신규', done: true }],
      },
    ],
  },
  {
    name: 'Process A-3',
    lead: 'Park Minsu Pro',
    sets: [
      {
        type: 'Equipment',
        items: [
          { name: 'Terminal plating line', kind: '신규', done: true },
          { name: 'Trimming press', kind: '신규', done: true },
        ],
      },
      {
        type: 'Element tech',
        items: [{ name: 'Plating thickness spec', kind: '수정', done: true }],
      },
    ],
  },
  {
    name: 'Process A-4',
    lead: 'Oh Jiho Pro',
    sets: [
      {
        type: 'Equipment',
        items: [{ name: 'Injection molder #5', kind: '수정', done: true }],
      },
      {
        type: 'Element tech',
        items: [
          { name: 'Epoxy fill conditions', kind: '신규', done: true },
          { name: 'Cure temperature profile', kind: '수정', done: true },
        ],
      },
    ],
  },
  {
    name: 'Process A-5',
    lead: 'Jang Haneul Pro',
    sets: [
      {
        type: 'Equipment',
        items: [
          { name: 'Continuous plating line', kind: '수정', done: true },
          { name: 'Rinse equipment', kind: '수정', done: true },
        ],
      },
      {
        type: 'Element tech',
        items: [{ name: 'Plating bath composition', kind: '수정', done: true }],
      },
    ],
  },
];

const DETAIL_PROCESSES = DETAIL_PROCESSES_RAW.map(enrichProcess);

/** Per-cycle workflow schedule — plans[i] / actual[i] align with WORKFLOW_STEPS indices */
const WORKFLOW_SCHEDULES = {
  'Product A-9': {
    plans: ['', '2026.09.30', '2026.10.03', '2026.10.08', '2026.10.13', '2026.10.17'],
    actual: ['2026.06.01', '', '', '', '', ''],
  },
  'Product A-8': {
    plans: ['', '2026.07.03', '2026.07.08', '2026.07.15', '2026.07.21', '2026.07.28'],
    actual: ['2026.02.20', '2026.03.02', '', '', '', ''],
  },
  'Product A-7': {
    plans: ['', '2025.12.05', '2025.12.08', '2025.12.15', '2025.12.19', '2025.12.22'],
    actual: ['2025.08.15', '2025.09.01', '2025.12.05', '2025.12.15', '2025.12.19', '2025.12.22'],
  },
  'Product B-6': {
    plans: ['', '2026.05.22', '2026.05.27', '2026.06.01', '2026.06.05', '2026.06.08'],
    actual: ['2026.01.10', '2026.02.16', '2026.05.22', '2026.06.01', '2026.06.05', '2026.06.08'],
  },
  'Product C-5': {
    plans: ['', '2026.06.25', '2026.06.30', '2026.07.07', '2026.07.11', '2026.06.28'],
    actual: ['2026.03.28', '2026.04.06', '', '', '', ''],
  },
  'Product C-4': {
    plans: ['', '2025.12.12', '2025.12.17', '2025.12.22', '2025.12.26', '2025.12.29'],
    actual: ['2025.08.20', '2025.09.08', '2025.12.12', '2025.12.22', '2025.12.26', '2025.12.29'],
  },
};

function getWorkflowSchedule(cycle) {
  if (!cycle) return { plans: [], actual: [] };
  if (cycle.workflowSchedule) return cycle.workflowSchedule;
  if (WORKFLOW_SCHEDULES[cycle.id]) return WORKFLOW_SCHEDULES[cycle.id];

  const created = cycle.created || '2026.06.21';
  const end = cycle.end || '';
  const deploy = cycle.deploy || '';
  return {
    plans: ['', end, '', '', '', deploy],
    actual: [created, cycle.start || '', '', '', '', deploy],
  };
}

function getDetailProcesses(_cycleId) {
  return DETAIL_PROCESSES.map((p) => ({
    ...p,
    sets: p.sets.map((s) => ({
      ...s,
      items: s.items.map((it) => ({ ...it })),
    })),
  }));
}

function tallyAllProcesses(processes) {
  return processes.reduce(
    (acc, proc) => {
      const t = tallyItems(proc);
      acc.done += t.done;
      acc.total += t.total;
      acc.wip += t.wip;
      return acc;
    },
    { done: 0, total: 0, wip: 0 },
  );
}

export {
  DETAIL_PROCESSES,
  WORKFLOW_SCHEDULES,
  getWorkflowSchedule,
  getDetailProcesses,
  tallyAllProcesses,
  enrichProcess,
  kindCounts,
  tallyItems,
};
