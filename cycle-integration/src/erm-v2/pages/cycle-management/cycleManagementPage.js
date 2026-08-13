import React, { useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Chip,
  DataTable,
  Input,
  Pagination,
  Select,
} from '../../../design-system/eds.js';
import {
  CURRENT_USER,
  DEPARTMENTS,
  PRODUCTS,
  getAllCycles,
  getFilterOptions,
} from '../../data/mockData.js';
import {
  filterCycles,
  getDdayInfo,
  getStatus,
  getStepInfo,
  sortCycles,
} from '../../utils/cycleHelpers.js';

const STAGE_TONE = {
  Planned: 'neutral',
  'In Progress': 'primary',
  Delayed: 'danger',
  Done: 'success',
};

function nameCell(cycle) {
  return (
    <span className="cyc-name">
      <span className="cyc-name__txt" title={cycle.name}>{cycle.name}</span>
      {cycle._new ? (
        <Badge tone="primary" className="is-emphasis">New</Badge>
      ) : null}
    </span>
  );
}

function stepCell(cycle) {
  const si = getStepInfo(cycle);
  return (
    <span className={`cyc-step${si.isWaiting ? ' is-wait' : ''}`}>
      <span className="cyc-step__lb">{si.label}</span>
      {si.isRework ? <span className="cyc-step__rw">Rework</span> : null}
    </span>
  );
}

function progCell(cycle) {
  const full = cycle.rate >= 100 ? ' is-full' : '';
  return (
    <span className="cyc-prog2">
      <span className={`cyc-prog2__bar${full}`}>
        <i style={{ width: `${cycle.rate}%` }} />
      </span>
      <span className="cyc-prog2__pct">{cycle.rate}%</span>
    </span>
  );
}

function clerkCell(cycle) {
  const mine = cycle.clerk === CURRENT_USER.name;
  const dept = DEPARTMENTS[cycle.clerk] || '';
  return (
    <span className={`cyc-clerk${mine ? ' is-me' : ''}`}>
      <span className="cyc-clerk__nm">{cycle.clerk} Pro</span>
      {dept ? <span className="cyc-clerk__dept">{dept}</span> : null}
    </span>
  );
}

function dueCell(cycle) {
  if (!cycle.end) {
    return <span className="cell-none" aria-label="Not set" />;
  }
  const dd = getDdayInfo(cycle);
  const done = cycle.stage === 'Deployed';
  return (
    <span className={`cyc-due ${done ? 'is-actual' : 'is-plan'}`}>
      {cycle.end}
      {dd ? <span className={`cyc-dday ${dd.cls}`}>{dd.text}</span> : null}
    </span>
  );
}

function CycleManagementPage({ onNavigate, onOpenCycle }) {
  const [cycles, setCycles] = useState(() => getAllCycles());
  const [query, setQuery] = useState('');
  const [mineOnly, setMineOnly] = useState(true);
  const [productFilters, setProductFilters] = useState([]);
  const [statusFilters, setStatusFilters] = useState([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sort, setSort] = useState({ key: 'priority', dir: 'asc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState('15');

  const filters = getFilterOptions();

  useEffect(() => {
    setCycles(getAllCycles());
  }, []);

  function toggleFilter(key, value) {
    const setter = key === 'product' ? setProductFilters : setStatusFilters;
    const current = key === 'product' ? productFilters : statusFilters;
    if (value === '__all') {
      setter([]);
      return;
    }
    setter(
      current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value],
    );
  }

  function removeFilter(key, value) {
    if (key === 'product') {
      setProductFilters(productFilters.filter((v) => v !== value));
    } else {
      setStatusFilters(statusFilters.filter((v) => v !== value));
    }
  }

  const totalActive = productFilters.length + statusFilters.length;

  const filtered = useMemo(
    () =>
      filterCycles(cycles, {
        query,
        mineOnly,
        productFilters,
        statusFilters,
        currentUser: CURRENT_USER.name,
        products: PRODUCTS,
      }),
    [cycles, query, mineOnly, productFilters, statusFilters],
  );

  const sorted = useMemo(() => sortCycles(filtered, sort, PRODUCTS), [filtered, sort]);
  const ps = Number(pageSize);
  const allRows = sorted;
  const pageCount = Math.max(1, Math.ceil(allRows.length / ps));
  const curPage = Math.min(page, pageCount);
  const rows = allRows.slice((curPage - 1) * ps, curPage * ps);

  useEffect(() => {
    setPage(1);
  }, [query, mineOnly, productFilters, statusFilters, pageSize]);

  const pills = [];
  filters.forEach((f) => {
    const selected = f.key === 'product' ? productFilters : statusFilters;
    selected.forEach((v) => {
      pills.push(
        <Chip
          key={`${f.key}-${v}`}
          type="removable"
          className="cyc-pill"
          onRemove={() => removeFilter(f.key, v)}
        >
          <span className="cyc-pill__lb">{f.label}</span>
          {v}
        </Chip>,
      );
    });
  });

  const columns = [
    {
      key: 'product',
      header: 'Product',
      width: 124,
      sticky: true,
      sortable: true,
      render: (c) => <span className="cyc-prod">{c.product}</span>,
    },
    {
      key: 'no',
      header: 'Cycle',
      width: 64,
      align: 'num',
      sortable: true,
      render: (c) => <span className="cyc-no">Cycle {c.no}</span>,
    },
    { key: 'name', header: 'Description', sortable: true, render: nameCell },
    {
      key: 'status',
      header: 'Status',
      width: 100,
      sortable: true,
      render: (c) => {
        const s = getStatus(c);
        return (
          <Badge variant="ghost" tone={STAGE_TONE[s] || 'neutral'} className="is-emphasis">
            {s}
          </Badge>
        );
      },
    },
    { key: 'step', header: 'Stage', width: 116, sortable: true, render: stepCell },
    { key: 'rate', header: 'Completion', width: 152, sortable: true, render: progCell },
    {
      key: 'start',
      header: 'Start date',
      width: 116,
      sortable: true,
      render: (c) =>
        c.start ? (
          <span className={`cyc-date ${c.stage !== 'Planned' ? 'is-actual' : 'is-plan'}`}>
            {c.start}
          </span>
        ) : (
          <span className="cell-none" />
        ),
    },
    { key: 'end', header: 'Due date', width: 184, sortable: true, render: dueCell },
    {
      key: 'clerk',
      header: 'Coordinator',
      width: 240,
      sortable: true,
      render: clerkCell,
    },
  ];

  return (
    <div className="cyc-wrap">
      <div className="cyc-phead">
        <div className="cyc-phead__main">
          <h1 className="cyc-phead__title font-heading-lg">Cycle Management</h1>
        </div>
      </div>

      <div className="cyc-toolbar">
        <div className="cyc-toolbar__left">
          <div className="cyc-search">
            <Input
              icon="search"
              value={query}
              onChange={setQuery}
              placeholder="Search product · cycle · coordinator"
            />
          </div>
          <Chip
            className="chip-md cyc-mine"
            selected={mineOnly}
            aria-pressed={String(mineOnly)}
            onClick={() => setMineOnly(!mineOnly)}
          >
            <svg className="i14" aria-hidden="true">
              <use href="#i-person" />
            </svg>
            My cycles only
          </Chip>
          <div className={`cyc-filter${filterOpen ? ' is-open' : ''}`} id="cycFilter">
            <Button
              variant="tertiary"
              size="md"
              className="cyc-filter__btn"
              selected={filterOpen || totalActive > 0}
              iconLeft="filter"
              aria-haspopup="true"
              aria-expanded={String(filterOpen)}
              onClick={() => setFilterOpen(!filterOpen)}
            >
              Filter
            </Button>
            {filterOpen ? (
              <div className="cyc-filter__panel" id="cycFilterPanel">
                {filters.map((f) => {
                  const sel = f.key === 'product' ? productFilters : statusFilters;
                  const none = sel.length === 0;
                  return (
                    <div className="cyc-fgroup" key={f.key}>
                      <span className="cyc-fgroup__lb">{f.label}</span>
                      <div className="chip-group">
                        <Chip selected={none} onClick={() => toggleFilter(f.key, '__all')}>
                          All
                        </Chip>
                        {f.options.map((o) => {
                          const on = sel.includes(o);
                          return (
                            <Chip key={o} selected={on} onClick={() => toggleFilter(f.key, o)}>
                              {o}
                            </Chip>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
          {totalActive ? (
            <Button
              variant="ghost"
              size="sm"
              className="cyc-clear"
              iconLeft="refresh"
              onClick={() => {
                setProductFilters([]);
                setStatusFilters([]);
              }}
            >
              Reset
            </Button>
          ) : null}
          {totalActive ? (
            <span className="nbdg inline cyc-fcount">
              {totalActive > 99 ? '99+' : totalActive}
            </span>
          ) : null}
          {totalActive ? <span className="cyc-pillsep" aria-hidden="true" /> : null}
          <div className="cyc-pills">{pills}</div>
        </div>
        <div className="cyc-toolbar__right">
          <Button
            variant="primary"
            size="md"
            iconLeft="add"
            onClick={() => onNavigate('/erm-v2/create-cycle')}
          >
            Open new cycle
          </Button>
        </div>
      </div>

      <div className="cyc-tablecard">
        <div className="cyc-tablescroll">
          <DataTable
            className="cyc-dt"
            columns={columns}
            rows={rows}
            rowKey={(c) => c.id}
            sort={sort.key === 'priority' ? null : sort}
            onSortChange={setSort}
            onRowClick={(c) => onOpenCycle(c.id)}
            emptyTitle="No cycles match your filters"
            emptyHint="Try changing your filters or search."
          />
        </div>
      </div>

      <div className="pg-bar">
        <div className="pg-bar__left">
          <span className="pg-count">{allRows.length} total</span>
          <Select
            className="sw-dd"
            size="sm"
            value={pageSize}
            onChange={(v) => {
              setPageSize(v);
              setPage(1);
            }}
            options={[
              { value: '15', label: 'Show 15' },
              { value: '30', label: 'Show 30' },
              { value: '50', label: 'Show 50' },
            ]}
          />
        </div>
        <Pagination page={curPage} total={pageCount} onChange={setPage} />
      </div>
    </div>
  );
}

export default CycleManagementPage;
