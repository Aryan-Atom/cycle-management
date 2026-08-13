/**
 * Pure helpers for cycle list/detail — no side effects, no window usage.
 */

import { TODAY, WORKFLOW_STEPS } from '../data/mockData.js';

const STAGE_TONE = {
  Planned: 'neutral',
  'In Progress': 'primary',
  Delayed: 'danger',
  Done: 'success',
};

const STAGE_ORDER = { Planned: 0, 'In Progress': 1, Delayed: 2, Done: 3 };

function parseDate(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split('.');
  return new Date(+parts[0], +parts[1] - 1, +parts[2]);
}

function getTodayDate() {
  return parseDate(TODAY);
}

function dayDiff(a, b) {
  return Math.round((a - b) / 86400000);
}

function isOverdue(cycle) {
  const end = parseDate(cycle.end);
  if (!end) return false;
  return dayDiff(end, getTodayDate()) < 0;
}

function getStatus(cycle) {
  if (cycle.stage === 'Deployed') return 'Done';
  if (cycle.stage === 'Planned') return 'Planned';
  return isOverdue(cycle) ? 'Delayed' : 'In Progress';
}

function getStatusTone(cycle) {
  return STAGE_TONE[getStatus(cycle)] || 'neutral';
}

function getDeployDate(cycle) {
  if (cycle.deploy) return parseDate(cycle.deploy);
  const end = parseDate(cycle.end);
  return end ? new Date(end.getTime() + 17 * 86400000) : null;
}

function getDdayInfo(cycle) {
  if (cycle.stage === 'Deployed' || cycle.stage === 'Planned') return null;
  const deploy = getDeployDate(cycle);
  if (!deploy) return null;
  const diff = dayDiff(deploy, getTodayDate());
  if (diff > 7) return null;
  if (diff < 0) return { cls: 'is-over', text: `D+${-diff}` };
  if (diff === 0) return { cls: 'is-soon', text: 'D-DAY' };
  return { cls: 'is-soon', text: `D-${diff}` };
}

function getStepInfo(cycle) {
  let current;
  if (cycle.stage === 'Deployed') current = 5;
  else if (cycle.stage === 'Approval') current = 4;
  else if (cycle.stage === 'Planned') current = 0;
  else if (cycle.rate >= 100) current = 3;
  else current = 1;

  const peak = typeof cycle.peak === 'number' ? Math.max(cycle.peak, current) : current;
  return {
    current,
    label: WORKFLOW_STEPS[current],
    isWaiting: cycle.stage === 'Planned',
    isRework: peak > current,
  };
}

function isOpenCycle(cycle) {
  return cycle.stage !== 'Deployed';
}

function productSortIndex(product, products) {
  const idx = products.indexOf(product);
  return idx < 0 ? 99 : idx;
}

function filterCycles(cycles, filters) {
  const { query, mineOnly, productFilters, statusFilters, currentUser, products } = filters;
  return cycles.filter((cycle) => {
    if (productFilters.length && !productFilters.includes(cycle.product)) return false;
    if (statusFilters.length && !statusFilters.includes(getStatus(cycle))) return false;
    if (mineOnly && cycle.clerk !== currentUser) return false;
    if (query) {
      const haystack = `${cycle.product} ${cycle.name} ${cycle.no} ${cycle.clerk}`.toLowerCase();
      if (!haystack.includes(query.toLowerCase())) return false;
    }
    if (products && products.length && !products.includes(cycle.product)) return false;
    return true;
  });
}

function sortCycles(cycles, sort, products) {
  const rows = cycles.slice();
  const dir = sort.dir === 'desc' ? -1 : 1;

  if (sort.key === 'priority') {
    rows.sort((a, b) => {
      const sa = STAGE_ORDER[getStatus(a)] ?? 0;
      const sb = STAGE_ORDER[getStatus(b)] ?? 0;
      if (sa !== sb) return sa - sb;
      const endA = parseDate(a.end)?.getTime() ?? Infinity;
      const endB = parseDate(b.end)?.getTime() ?? Infinity;
      const endDiff = isOpenCycle(a) ? endA - endB : endB - endA;
      if (endDiff) return endDiff;
      const prodDiff = productSortIndex(a.product, products) - productSortIndex(b.product, products);
      if (prodDiff) return prodDiff;
      return b.no - a.no;
    });
    return rows;
  }

  rows.sort((a, b) => {
    let diff = 0;
    switch (sort.key) {
      case 'product':
        diff = productSortIndex(a.product, products) - productSortIndex(b.product, products);
        break;
      case 'no':
        diff = a.no - b.no;
        break;
      case 'name':
        diff = a.name.localeCompare(b.name);
        break;
      case 'status':
        diff = (STAGE_ORDER[getStatus(a)] ?? 0) - (STAGE_ORDER[getStatus(b)] ?? 0);
        break;
      case 'step':
        diff = getStepInfo(a).current - getStepInfo(b).current;
        break;
      case 'rate':
        diff = a.rate - b.rate;
        break;
      case 'start':
        diff = (parseDate(a.start)?.getTime() ?? 0) - (parseDate(b.start)?.getTime() ?? 0);
        break;
      case 'end':
        diff = (parseDate(a.end)?.getTime() ?? 0) - (parseDate(b.end)?.getTime() ?? 0);
        break;
      case 'clerk':
        diff = a.clerk.localeCompare(b.clerk);
        break;
      default:
        diff = 0;
    }
    diff *= dir;
    if (diff) return diff;
    return b.no - a.no;
  });

  rows.sort((a, b) => (b._new ? 1 : 0) - (a._new ? 1 : 0));
  return rows;
}

function paginateRows(rows, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    rows: rows.slice(start, start + pageSize),
    page: safePage,
    totalPages,
    totalCount: rows.length,
  };
}

export {
  STAGE_TONE,
  parseDate,
  getStatus,
  getStatusTone,
  getDdayInfo,
  getStepInfo,
  filterCycles,
  sortCycles,
  paginateRows,
};
