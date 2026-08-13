/* 차수 관리 (간사) — EDS React 프리미티브로 재작성.
   · 인프라(routes.js·cycles-data.js·demo.js) 재사용. 비주얼: proto/operator-cycles.css.
   · 표 = DataTable(정렬·sticky·행 액션·empty), 셀은 기존 CSS 클래스로 커스텀 렌더.
   · 툴바 = Input(검색)·Chip(내 담당만)·필터 버튼+패널·removable 칩 pills. */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var GNB = E.GNB, DataTable = E.DataTable, Chip = E.Chip, Input = E.Input, Button = E.Button, Badge = E.Badge, Icon = E.Icon, Menu = E.Menu, Breadcrumb = E.Breadcrumb, Pagination = E.Pagination, Select = E.Select;
  var h = React.createElement;
  var useState = React.useState, useEffect = React.useEffect;
  function R() { return window.ELMRoutes; }
  function href(p) { return R() ? R().href(p) : p; }
  function delayNav(p) { var u = href(p); setTimeout(function () { location.href = u; }, 80); }

  // 기준일(오늘)은 SSOT(ELMCycles.TODAY)에서 단일 공급 — 전 페이지 동일.
  var TODAY = (function () { var s = (window.ELMCycles && window.ELMCycles.TODAY) || '2026.06.21'; var m = s.split('.'); return new Date(+m[0], +m[1] - 1, +m[2]); })();
  var ME = (window.ELMCycles && window.ELMCycles.ME) || 'Lee Ganza';
  var DEPT = { 'Lee Ganza': 'Equipment Development Team', 'Kim Doyoon': 'Equipment Development Team', 'Park Minsu': 'Equipment Planning Team' };
  var PRODUCTS = (window.ELMCycles && window.ELMCycles.PRODUCTS.slice()) || ['Product A', 'Product B', 'Product C'];

  var STAGE = { 'Planned': 'neutral', 'In Progress': 'primary', 'Delayed': 'danger', 'Done': 'success' };
  var STAGE_ORDER = { 'Planned': 0, 'In Progress': 1, 'Delayed': 2, 'Done': 3 };
  var STEPS = ['Created', 'Authoring', 'Closing', 'Review', 'Approval', 'Deployed'];

  function parse(s) { if (!s) return null; var m = s.split('.'); return new Date(+m[0], +m[1] - 1, +m[2]); }
  function dayDiff(a, b) { return Math.round((a - b) / 86400000); }
  function overdue(c) { var e = parse(c.end); return e ? dayDiff(e, TODAY) < 0 : false; }
  function statusOf(c) { if (c.stage === 'Deployed') return 'Done'; if (c.stage === 'Planned') return 'Planned'; return overdue(c) ? 'Delayed' : 'In Progress'; }
  function isOpen(c) { return c.stage !== 'Deployed'; }
  function endVal(c) { var d = parse(c.end); return d ? d.getTime() : Infinity; }
  function prodOrder(p) { var i = PRODUCTS.indexOf(p); return i < 0 ? 99 : i; }
  function stageOrder(c) { return STAGE_ORDER[statusOf(c)] || 0; }
  function deployDate(c) { if (c.deploy) return parse(c.deploy); var e = parse(c.end); return e ? new Date(+e + 17 * 86400000) : null; }
  function ddayInfo(c) {
    if (c.stage === 'Deployed' || c.stage === 'Planned') return null;
    var dp = deployDate(c); if (!dp) return null;
    var d = dayDiff(dp, TODAY);
    if (d > 7) return null;              // 배포 예정일까지 1주일 밖이면 미표기
    if (d < 0) return { cls: 'is-over', txt: 'D+' + (-d) };
    if (d === 0) return { cls: 'is-soon', txt: 'D-DAY' };
    return { cls: 'is-soon', txt: 'D-' + d };
  }
  function stepInfo(c) {
    var st = c.stage, cur;
    if (st === 'Deployed') cur = 5; else if (st === 'Approval') cur = 4; else if (st === 'Planned') cur = 0; else if (c.rate >= 100) cur = 3; else cur = 1;
    var peak = (typeof c.peak === 'number') ? Math.max(c.peak, cur) : cur;
    return { cur: cur, label: STEPS[cur], wait: st === 'Planned', rework: peak > cur };
  }

  var FILTERS = [
    { key: 'product', label: 'Product', opts: PRODUCTS },
    { key: 'status', label: 'Status', opts: ['Planned', 'In Progress', 'Delayed', 'Done'] }
  ];

  // ── 셀 렌더 ──
  function nameCell(c) { return h('span', { className: 'cyc-name' }, h('span', { className: 'cyc-name__txt', title: c.name }, c.name), c._new ? h(Badge, { tone: 'primary', className: 'is-emphasis' }, 'New') : null); }
  function stepCell(c) { var si = stepInfo(c); return h('span', { className: 'cyc-step' + (si.wait ? ' is-wait' : '') }, h('span', { className: 'cyc-step__lb' }, si.label), si.rework ? h('span', { className: 'cyc-step__rw' }, 'Rework') : null); }
  function progCell(c) { var full = c.rate >= 100 ? ' is-full' : ''; return h('span', { className: 'cyc-prog2' }, h('span', { className: 'cyc-prog2__bar' + full }, h('i', { style: { width: c.rate + '%' } })), h('span', { className: 'cyc-prog2__pct' }, c.rate + '%')); }
  function clerkCell(c) { var mine = c.clerk === ME, dept = DEPT[c.clerk] || ''; return h('span', { className: 'cyc-clerk' + (mine ? ' is-me' : '') }, h('span', { className: 'cyc-clerk__nm' }, c.clerk + ' Pro'), dept ? h('span', { className: 'cyc-clerk__dept' }, dept) : null); }
  function dueCell(c) { if (!c.end) return h('span', { className: 'cell-none', 'aria-label': 'Not set' }); var dd = ddayInfo(c); var done = c.stage === 'Deployed'; return h('span', { className: 'cyc-due ' + (done ? 'is-actual' : 'is-plan') }, c.end, dd ? h('span', { className: 'cyc-dday ' + dd.cls }, dd.txt) : null); }

  var go;  // 상세 이동 (App 안에서 바인딩)

  // ── GNB 모듈 레일 (사이드 내비는 전역 공통 Shell.SideRail로 통합) ──
  function Rail(props) {
    return h(window.ELMShell.ModuleRail, { activeKey: props.navKey || 'roadmap',
      onSelect: function (k) { if (k === 'home') { props.onNav('home'); delayNav('ELM home.html'); } } });
  }

  // 진입 제품(?p=) — SPA에선 해시 쿼리, 멀티페이지에선 location.search
  var ENTRY_PRODUCT = '';
  function readEntryProduct() {
    ENTRY_PRODUCT = '';
    try {
      var src = (window.ELMSPA && window.ELMSPA.query) ? window.ELMSPA.query() : new URLSearchParams(location.search);
      var _p = src.get('p'); if (_p) { _p = decodeURIComponent(_p); if (PRODUCTS.indexOf(_p) >= 0) ENTRY_PRODUCT = _p; }
    } catch (e) {}
  }
  readEntryProduct();

  function App() {
    var s_c = useState(false), collapsed = s_c[0], setCollapsed = s_c[1];
    var s_nav = useState(null), navKey = s_nav[0], setNavKey = s_nav[1];
    var s_cy = useState(function () { return window.ELMCycles ? window.ELMCycles.all().slice() : []; }), cycles = s_cy[0], setCycles = s_cy[1];
    var s_q = useState(''), q = s_q[0], setQ = s_q[1];
    var s_mine = useState(!ENTRY_PRODUCT), mine = s_mine[0], setMine = s_mine[1];
    var s_prod = useState(ENTRY_PRODUCT ? [ENTRY_PRODUCT] : []), fProduct = s_prod[0], setFProduct = s_prod[1];
    var s_stat = useState([]), fStatus = s_stat[0], setFStatus = s_stat[1];
    var s_sort = useState({ key: 'priority', dir: 'asc' }), sort = s_sort[0], setSort = s_sort[1];
    var s_fo = useState(false), filterOpen = s_fo[0], setFilterOpen = s_fo[1];
    var s_page = useState(1), page = s_page[0], setPage = s_page[1];
    var s_ps = useState('15'), pageSize = s_ps[0], setPageSize = s_ps[1];
    var s_toast = useState(null), toast = s_toast[0], setToast = s_toast[1];
    var toastTimer = React.useRef();

    go = function (c) { location.href = href('operator-cycle-detail.html?c=' + encodeURIComponent(c.product + '-' + c.no)); };

    function showToast(html, undoFn) { setToast({ html: html, undoFn: undoFn }); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(function () { setToast(null); }, undoFn ? 6000 : 4400); }

    // 신규 차수 반영
    useEffect(function () {
      var raw; try { raw = sessionStorage.getItem('elmNewCycle'); } catch (e) {}
      if (!raw) return; try { sessionStorage.removeItem('elmNewCycle'); } catch (e) {}
      var nc; try { nc = JSON.parse(raw); } catch (e) { return; } if (!nc || !nc.product) return;
      if (PRODUCTS.indexOf(nc.product) < 0) PRODUCTS.push(nc.product);
      var no = window.ELMCycles ? window.ELMCycles.nextNo(nc.product) : 1;
      var rec = { product: nc.product, no: no, name: nc.name || 'New cycle', stage: 'Planned', rate: 0, start: nc.start || '', end: nc.end || '', deploy: nc.deploy || '', clerk: ME, created: (window.ELMCycles && window.ELMCycles.TODAY) || '', _new: true };
      if (window.ELMCycles) window.ELMCycles.add(rec);
      setCycles(function (cs) { return [rec].concat(cs); });
      showToast('New cycle <b>' + rec.product + ' Cycle ' + rec.no + ' · ' + rec.name + '</b> created.');
    }, []);

    // 데모 액션 등록 — 카탈로그(spa.js)가 노출을 소유. 여기선 핸들러만 제공한다.
    //  · 'seedCycle'(새 차수 데이터 넣기)은 새 차수 열기 화면 소속 → create-screen.js가 폼 채우기로 제공.
    //  · 여기선 생성한 차수를 되돌리는 'resetCycle'만 제공한다.
    useEffect(function () {
      if (!window.ELMCycles || !window.ELMSPA || !window.ELMSPA.demo) return;
      window.ELMSPA.demo.provide('resetCycle', {
        enabled: function () { return window.ELMCycles.createdCount() > 0; },
        run: function () { window.ELMCycles.clearCreated(); setCycles(window.ELMCycles.all().slice()); showToast('All created cycles have been reset.'); }
      });
    }, []);

    function deleteCycle(product, no) {
      var idx = cycles.findIndex(function (c) { return c.product === product && c.no === no; });
      if (idx < 0) return;
      var removed = cycles[idx];
      setCycles(cycles.filter(function (_, i) { return i !== idx; }));
      if (window.ELMCycles) window.ELMCycles.removeCreated(product + '-' + no);
      showToast('<b>' + removed.product + ' Cycle ' + removed.no + '</b> deleted.', function () {
        if (removed._new && window.ELMCycles) window.ELMCycles.add(removed);
        setCycles(function (cs) { var n = cs.slice(); n.splice(Math.min(idx, n.length), 0, removed); return n; }); setToast(null);
      });
    }

    function toggleFilter(key, v) {
      var cur = key === 'product' ? fProduct : fStatus, set = key === 'product' ? setFProduct : setFStatus;
      if (v === '__all') return set([]);
      set(cur.indexOf(v) >= 0 ? cur.filter(function (x) { return x !== v; }) : cur.concat([v]));
    }
    function removeFilter(key, v) { var set = key === 'product' ? setFProduct : setFStatus; (key === 'product' ? fProduct : fStatus); set((key === 'product' ? fProduct : fStatus).filter(function (x) { return x !== v; })); }
    function clearFilters() { setFProduct([]); setFStatus([]); }
    var totalActive = fProduct.length + fStatus.length;

    // 정렬·필터 적용
    function scoped() { return cycles.filter(function (c) { return PRODUCTS.indexOf(c.product) >= 0; }); }
    function sortRows(rows) {
      var r = rows.slice(), k = sort.key, sgn = sort.dir === 'desc' ? -1 : 1;
      if (k === 'priority') {
        r.sort(function (a, b) { var sa = stageOrder(a), sb = stageOrder(b); if (sa !== sb) return sa - sb; var d = isOpen(a) ? (endVal(a) - endVal(b)) : (endVal(b) - endVal(a)); if (d) return d; return prodOrder(a.product) - prodOrder(b.product) || (b.no - a.no); });
      } else {
        r.sort(function (a, b) {
          var d = 0;
          if (k === 'product') d = prodOrder(a.product) - prodOrder(b.product);
          else if (k === 'no') d = a.no - b.no;
          else if (k === 'name') d = a.name.localeCompare(b.name, 'ko');
          else if (k === 'status') d = stageOrder(a) - stageOrder(b);
          else if (k === 'step') d = stepInfo(a).cur - stepInfo(b).cur;
          else if (k === 'rate') d = a.rate - b.rate;
          else if (k === 'start') d = (parse(a.start) || 0) - (parse(b.start) || 0);
          else if (k === 'end') d = (parse(a.end) || 0) - (parse(b.end) || 0);
          else if (k === 'clerk') d = a.clerk.localeCompare(b.clerk, 'ko');
          d *= sgn; if (d) return d;
          if (k !== 'product') { var pd = prodOrder(a.product) - prodOrder(b.product); if (pd) return pd; }
          return b.no - a.no;
        });
      }
      r.sort(function (a, b) { return (b._new ? 1 : 0) - (a._new ? 1 : 0); });
      return r;
    }
    function visibleRows() {
      var rows = scoped().filter(function (c) {
        if (fProduct.length && fProduct.indexOf(c.product) < 0) return false;
        if (fStatus.length && fStatus.indexOf(statusOf(c)) < 0) return false;
        if (mine && c.clerk !== ME) return false;
        if (q) { var s = q.toLowerCase(); if ((c.product + ' ' + c.name + ' ' + c.no + '차 ' + (c.kind || '') + ' ' + c.clerk).toLowerCase().indexOf(s) < 0) return false; }
        return true;
      });
      return sortRows(rows);
    }

    var cols = [
      { key: 'product', header: 'Product', width: 124, sticky: true, sortable: true, render: function (c) { return h('span', { className: 'cyc-prod' }, c.product); } },
      { key: 'no', header: 'Cycle', width: 64, align: 'num', sortable: true, render: function (c) { return h('span', { className: 'cyc-no' }, 'Cycle ' + c.no); } },
      { key: 'name', header: 'Description', sortable: true, render: nameCell },
      { key: 'status', header: 'Status', width: 100, sortable: true, render: function (c) { var s = statusOf(c); return h(Badge, { variant: 'ghost', tone: STAGE[s] || 'neutral', className: 'is-emphasis' }, s); } },
      { key: 'step', header: 'Stage', width: 116, sortable: true, render: stepCell },
      { key: 'rate', header: 'Completion', width: 152, sortable: true, render: progCell },
      { key: 'start', header: 'Start date', width: 116, sortable: true, render: function (c) { return c.start ? h('span', { className: 'cyc-date ' + (c.stage !== 'Planned' ? 'is-actual' : 'is-plan') }, c.start) : h('span', { className: 'cell-none' }); } },
      { key: 'end', header: 'Due date', width: 184, sortable: true, render: dueCell },
      { key: 'clerk', header: 'Coordinator', width: 240, sortable: true, render: clerkCell }
    ];

    var allRows = visibleRows();
    var ps = +pageSize;
    var pageCount = Math.max(1, Math.ceil(allRows.length / ps));
    var curPage = Math.min(page, pageCount);
    var rows = allRows.slice((curPage - 1) * ps, curPage * ps);
    useEffect(function () { setPage(1); }, [q, mine, fProduct, fStatus, pageSize]);
    var pills = [];
    FILTERS.forEach(function (f) { (f.key === 'product' ? fProduct : fStatus).forEach(function (v) {
      pills.push(h(Chip, { type: 'removable', className: 'cyc-pill', key: f.key + v, onRemove: function () { removeFilter(f.key, v); } }, h('span', { className: 'cyc-pill__lb' }, f.label), v)); }); });

    return h('div', { className: 'app has-topbar' },
      h((window.ELMShell || {}).TopBar, { onBrand: function () { delayNav('ELM home.html'); } }),
      h(Rail, { navKey: navKey, onNav: setNavKey }),
      h((window.ELMShell || {}).SideRail, { module: 'roadmap', active: ENTRY_PRODUCT ? { product: ENTRY_PRODUCT } : { key: 'cycles' } }),
      h('div', { className: 'main' }, h('main', { className: 'scroll' }, h('div', { className: 'cyc-wrap' },
        h('div', { className: 'cyc-phead' }, h('div', { className: 'cyc-phead__main' }, h('h1', { className: 'cyc-phead__title font-heading-lg' }, 'Cycle Management'))),
        h('div', { className: 'cyc-toolbar' },
          h('div', { className: 'cyc-toolbar__left' },
            h('div', { className: 'cyc-search' }, h(Input, { icon: 'search', value: q, onChange: setQ, placeholder: 'Search product · cycle · coordinator' })),
            h(Chip, { className: 'chip-md cyc-mine', selected: mine, 'aria-pressed': String(mine), onClick: function () { setMine(!mine); } }, h('svg', { className: 'i14', 'aria-hidden': 'true' }, h('use', { href: '#i-person' })), 'My cycles only'),
            h('div', { className: 'cyc-filter' + (filterOpen ? ' is-open' : ''), id: 'cycFilter' },
              h(Button, { variant: 'tertiary', size: 'md', className: 'cyc-filter__btn', selected: filterOpen || totalActive > 0, iconLeft: 'filter', 'aria-haspopup': 'true', 'aria-expanded': String(filterOpen), onClick: function () { setFilterOpen(!filterOpen); } }, 'Filter'),
              filterOpen ? h('div', { className: 'cyc-filter__panel', id: 'cycFilterPanel' },
                FILTERS.map(function (f) { var sel = f.key === 'product' ? fProduct : fStatus; var none = sel.length === 0;
                  return h('div', { className: 'cyc-fgroup', key: f.key }, h('span', { className: 'cyc-fgroup__lb' }, f.label),
                    h('div', { className: 'chip-group' }, h(Chip, { selected: none, onClick: function () { toggleFilter(f.key, '__all'); } }, 'All'),
                      f.opts.map(function (o) { var on = sel.indexOf(o) >= 0; return h(Chip, { key: o, selected: on, onClick: function () { toggleFilter(f.key, o); } }, o); }))); })) : null),
            totalActive ? h(Button, { variant: 'ghost', size: 'sm', className: 'cyc-clear', iconLeft: 'refresh', onClick: clearFilters }, 'Reset') : null,
            totalActive ? h('span', { className: 'nbdg inline cyc-fcount' }, totalActive > 99 ? '99+' : totalActive) : null,
            totalActive ? h('span', { className: 'cyc-pillsep', 'aria-hidden': 'true' }) : null,
            h('div', { className: 'cyc-pills' }, pills)),
          h('div', { className: 'cyc-toolbar__right' },
            h(Button, { variant: 'primary', size: 'md', iconLeft: 'add', onClick: function () { if (window.ELMSPA) { location.hash = '#/create'; } else { location.href = R() ? R().href('ELM home.html#create', 'Coordinator') : 'ELM home.html#create'; } } }, 'Open new cycle'))),
        h('div', { className: 'cyc-tablecard' },
          h('div', { className: 'cyc-tablescroll' },
          h(DataTable, { className: 'cyc-dt', columns: cols, rows: rows, rowKey: function (c) { return c.product + '-' + c.no; },
            sort: sort.key === 'priority' ? null : sort, onSortChange: function (s) { setSort(s); },
            onRowClick: function (c) { go(c); },
            emptyTitle: 'No cycles match your filters', emptyHint: 'Try changing your filters or search.' }))),
        h('div', { className: 'pg-bar' },
          h('div', { className: 'pg-bar__left' },
            h('span', { className: 'pg-count' }, allRows.length + ' total'),
            h(Select, { className: 'sw-dd', size: 'sm', value: pageSize, onChange: function (v) { setPageSize(v); setPage(1); }, options: [{ value: '15', label: 'Show 15' }, { value: '30', label: 'Show 30' }, { value: '50', label: 'Show 50' }] })),
          h(Pagination, { page: curPage, total: pageCount, onChange: setPage }))
      ))),
      toast ? h('div', { className: 'toast is-in', role: 'status' }, h('span', { className: 'toast-icon', 'aria-hidden': 'true' }, h('svg', { viewBox: '0 0 16 16' }, h('use', { href: '#i-status-success' }))), h('span', { className: 'toast-msg', dangerouslySetInnerHTML: { __html: toast.html } }), toast.undoFn ? h('button', { className: 'toast-action', type: 'button', onClick: toast.undoFn }, 'Undo') : null) : null
    );
  }

  function mount(el) {
    readEntryProduct();
    var root = ReactDOM.createRoot(el);
    if (ReactDOM.flushSync) ReactDOM.flushSync(function () { root.render(h(App)); });
    else root.render(h(App));
    return root;
  }
  if (window.ELMSPA && window.ELMSPA.register) {
    window.ELMSPA.register('cycles', mount);
  } else {
    mount(document.getElementById('app'));
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="#"]'); if (a) e.preventDefault(); }, false);
  }
})();
