/**
 * Cycle management mock data — single source of truth for erm-v2.
 * Replace with API calls when integrating into your application.
 */

import {
  DETAIL_PROCESSES,
  getDetailProcesses,
  getWorkflowSchedule,
  tallyAllProcesses,
} from './detailMockData.js';

const CURRENT_USER = {
  id: 'user-001',
  name: 'Lee Ganza',
  role: 'Part Leader',
  dept: 'Equipment Development Team',
};

const PRODUCTS = ['Product A', 'Product B', 'Product C'];

const DEPARTMENTS = {
  'Lee Ganza': 'Equipment Development Team',
  'Kim Doyoon': 'Equipment Development Team',
  'Park Minsu': 'Equipment Planning Team',
};

const TODAY = '2026.06.21';

const WORKFLOW_STEPS = ['Created', 'Authoring', 'Closing', 'Review', 'Approval', 'Deployed'];

const STATUS_OPTIONS = ['Planned', 'In Progress', 'Delayed', 'Done'];

const BASE_CYCLES = [
  { id: 'Product A-9', product: 'Product A', no: 9, name: '2026 H2 Regular Planning', stage: 'Planned', rate: 0, start: '2026.07.01', end: '2026.09.30', deploy: '', clerk: 'Lee Ganza', created: '2026.06.01' },
  { id: 'Product A-8', product: 'Product A', no: 8, name: '2026 H1 Regular Planning', stage: 'In Progress', rate: 61, start: '2026.03.02', end: '2026.07.03', deploy: '', clerk: 'Lee Ganza', created: '2026.02.20' },
  { id: 'Product A-7', product: 'Product A', no: 7, name: '2025 H2 Regular Planning', stage: 'Deployed', rate: 100, start: '2025.09.01', end: '2025.12.05', deploy: '2025.12.22', clerk: 'Lee Ganza', created: '2025.08.15' },
  { id: 'Product B-6', product: 'Product B', no: 6, name: '2026 H1 Regular Planning', stage: 'Deployed', rate: 100, start: '2026.02.16', end: '2026.05.22', deploy: '2026.06.08', clerk: 'Lee Ganza', created: '2026.01.10' },
  { id: 'Product C-5', product: 'Product C', no: 5, name: '2026 H1 Regular Planning', stage: 'In Progress', rate: 68, start: '2026.04.06', end: '2026.06.25', deploy: '2026.06.28', clerk: 'Lee Ganza', created: '2026.03.28' },
  { id: 'Product C-4', product: 'Product C', no: 4, name: '2025 H2 Regular Planning', stage: 'Deployed', rate: 100, start: '2025.09.08', end: '2025.12.12', deploy: '2025.12.29', clerk: 'Kim Doyoon', created: '2025.08.20' },
];

/** In-memory store — swap for Redux / API in production */
let createdCycles = [];

function getAllCycles() {
  return [...createdCycles, ...BASE_CYCLES];
}

function getCycleById(cycleId) {
  return getAllCycles().find((c) => c.id === cycleId) || null;
}

function nextCycleNo(product) {
  const existing = getAllCycles().filter((c) => c.product === product);
  if (!existing.length) return 1;
  return Math.max(...existing.map((c) => c.no)) + 1;
}

function addCycle(payload) {
  const no = nextCycleNo(payload.product);
  const record = {
    id: `${payload.product}-${no}`,
    product: payload.product,
    no,
    name: payload.name,
    stage: 'Planned',
    rate: 0,
    start: payload.start || '',
    end: payload.end || '',
    deploy: payload.deploy || '',
    clerk: CURRENT_USER.name,
    created: TODAY,
    _new: true,
  };
  createdCycles = [record, ...createdCycles];
  return record;
}

function removeCycle(cycleId) {
  createdCycles = createdCycles.filter((c) => c.id !== cycleId);
}

function resetCreatedCycles() {
  createdCycles = [];
}

const CREATE_PROCESSES = ['Process A-1', 'Process A-2', 'Process A-3', 'Process A-4', 'Process A-5'];

function getCreateProcesses() {
  return CREATE_PROCESSES;
}

function getDepartment(clerkName) {
  return DEPARTMENTS[clerkName] || '—';
}

function getFilterOptions() {
  return [
    { key: 'product', label: 'Product', options: PRODUCTS },
    { key: 'status', label: 'Status', options: STATUS_OPTIONS },
  ];
}

const mockData = {
  CURRENT_USER,
  PRODUCTS,
  DEPARTMENTS,
  TODAY,
  WORKFLOW_STEPS,
  STATUS_OPTIONS,
  BASE_CYCLES,
  getAllCycles,
  getCycleById,
  nextCycleNo,
  addCycle,
  removeCycle,
  resetCreatedCycles,
  getDepartment,
  getFilterOptions,
  getDetailProcesses,
  getCreateProcesses,
  getWorkflowSchedule,
  tallyAllProcesses,
  DETAIL_PROCESSES,
};

export default mockData;
export {
  CURRENT_USER,
  PRODUCTS,
  DEPARTMENTS,
  TODAY,
  WORKFLOW_STEPS,
  STATUS_OPTIONS,
  BASE_CYCLES,
  getAllCycles,
  getCycleById,
  nextCycleNo,
  addCycle,
  removeCycle,
  resetCreatedCycles,
  getDepartment,
  getFilterOptions,
  getDetailProcesses,
  getCreateProcesses,
  getWorkflowSchedule,
  tallyAllProcesses,
  DETAIL_PROCESSES,
};
