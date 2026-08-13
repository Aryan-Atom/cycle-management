/* 내 권한 (my-permissions) — 전 모듈 통합, 모든 사용자용. GNB 우상단 «권한 관리» 유틸 진입.
   구성(기획안 B):
    · 보유 권한 — 모듈·제품·공정·권한(조회/쓰기/보안)·부여경로(역할/신청)·부여일.
    · 신청 현황 — 내가 낸 신청의 대기·승인·반려 상태.
    · 권한 신청 — 공용 RequestModal(perm-request.js)로 복수 공정·교차 권한 신청 → 대기로 추가.
   셸: TopBar + ModuleRail(모듈 무관 전역 페이지라 SideRail 없음). EDS 프리미티브만 사용.
   비주얼: my-permissions.scoped.css('.mp-*' + 페이지 스코프). */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var Button = E.Button, Badge = E.Badge, Input = E.Input, DataTable = E.DataTable, Tabs = E.Tabs,
      Breadcrumb = E.Breadcrumb, SectionMessage = E.SectionMessage, Tooltip = E.Tooltip, SideSheet = E.SideSheet, Pagination = E.Pagination, Select = E.Select;
  var h = React.createElement;
  var useState = React.useState, useRef = React.useRef;
  var C = window.ELMCycles || {};
  var ME = (window.ELMShell && window.ELMShell.IDENTITY) ? window.ELMShell.IDENTITY : { name: '이간사 프로', dept: 'Equipment Development Team' };

  function ic(name, sz) { return h('svg', { className: 'i' + (sz || 16), 'aria-hidden': 'true' }, h('use', { href: '#i-' + name })); }
  function clerkOf(p) { return (window.ELMPermRequest && window.ELMPermRequest.clerkOf) ? window.ELMPermRequest.clerkOf(p) : 'Lee Ganza'; }

  // 권한 값(조회·쓰기·보안)은 '상태'가 아니라 속성 → 신호등(dot) 아님. 평범한 값 뱃지(neutral solid).
  function permBadge(v) { return h(Badge, { key: v, tone: 'neutral', className: 'mp-perm' }, v); }
  function permList(perms) { return h('span', { className: 'mp-perms' }, perms.map(permBadge)); }

  // ── 데이터 = ELMPermStore (역할 페르소나별 단일 출처, 세션 지속) ──
  // 보유/신청 데이터·승인 파생은 모두 스토어가 소유. 화면은 구독만 한다.
  var Store = window.ELMPermStore;
  var useEffect = React.useEffect;
  var PRODUCTS = (C.PRODUCTS || ['Product A', 'Product B', 'Product C']);

  function App() {
    var tb = useState('held'), tab = tb[0], setTab = tb[1];
    var qq = useState(''), q = qq[0], setQ = qq[1];
    var vv = useState(0), setVer = vv[1];   // 스토어 변경 시 재읽기 트리거
    var md = useState(false), modalOpen = md[0], setModalOpen = md[1];
    var mcx = useState(null), modalCtx = mcx[0], setModalCtx = mcx[1];   // 신청 모달 진입 컨텍스트 {product, proc}
    var ts = useState(null), toast = ts[0], setToast = ts[1];
    var hs = useState(null), heldSort = hs[0], setHeldSort = hs[1];
    var rs = useState(null), reqSort = rs[0], setReqSort = rs[1];
    var od = useState(null), openReqId = od[0], setOpenReqId = od[1];
    function setOpenReq(row) { setOpenReqId(row ? row.id : null); }
    var ab = useState(0), approvedBanner = ab[0], setApprovedBanner = ab[1];  // 방금 승인된 권한 건수(성공 배너)
    var pg = useState(1), page = pg[0], setPage = pg[1];
    var ps = useState('15'), pageSize = ps[0], setPageSize = ps[1];
    var toastTimer = useRef();
    var setTabRef = useRef(setTab), showToastRef = useRef(), openModalRef = useRef();
    function showToast(msg) { setToast(msg); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(function () { setToast(null); }, 3800); }
    setTabRef.current = setTab; showToastRef.current = showToast;
    function openModal(ctx) { setModalCtx(ctx || null); setModalOpen(true); }
    openModalRef.current = openModal;

    var stState = Store ? Store.state() : { who: ME, held: [], reqs: [] };
    var HOLD = stState.held;
    var reqs = stState.reqs;
    var ME2 = stState.who || ME;

    // 스토어 구독 + 데모 액션 등록(마운트 1회) ──────────────────────
    useEffect(function () {
      function onChange() { setVer(function (n) { return n + 1; }); }
      window.addEventListener('elmpermchange', onChange);
      if (window.ELMSPA && window.ELMSPA.demo && Store) {
        var D = window.ELMSPA.demo;
        // 신청 모달 열기 — 막혔던 Process A-6 컨텍스트로 프리필. (자동 제출이 아니라 실제 모달 흐름을 보여준다)
        D.provide('mpSubmit', { run: function () {
          setApprovedBanner(0);
          if (openModalRef.current) openModalRef.current({ product: 'Product A', proc: 'Process A-6' });
        } });
        // 대기 건이 없으면 방금 막힌 Process A-6 신청을 자동 생성 → 이후 스텝(승인/반려/현황)이 항상 볼 것을 보장.
        function ensurePending() {
          if (Store.pendingCount() >= 1) return;
          Store.submit({ grants: [{ product: 'Product A', proc: 'Process A-6', perm: 'View' }, { product: 'Product A', proc: 'Process A-6', perm: 'Write' }], reason: 'Need view/write access to Process A-6 to support cycle-3 core-tech authoring.', count: 2 });
        }
        D.provide('mpApprove', { run: function () {
          ensurePending();
          var res = Store.decide('Approval'); if (!res) return;
          setTabRef.current('held'); setApprovedBanner(res.req.grants.length);
          showToastRef.current('Permission request approved. Added to held permissions.');
        } });
        D.provide('mpReject', { run: function () {
          ensurePending();
          var res = Store.decide('반려'); if (!res) return;
          setApprovedBanner(0); setTabRef.current('req');
          if (res.req && res.req.id) setOpenReqId(res.req.id);   // 반려 상세 시트를 바로 열어 사유+재신청 노출
          showToastRef.current('Permission request rejected. Check the reason and reapply if needed.');
        } });
        D.provide('mpReset', { run: function () {
          Store.reset(); setApprovedBanner(0); setTabRef.current('held');
          showToastRef.current('Permission demo reset.');
        } });
        // 가이드 '승인 대기 확인' — 대기 건을 보장한 뒤 신청 현황 탭으로 전환해 '대기' 행을 보여준다.
        D.provide('mpViewReqs', { run: function () { ensurePending(); setApprovedBanner(0); setTabRef.current('req'); } });
      }
      return function () { window.removeEventListener('elmpermchange', onChange); };
    }, []);

    var pendingCount = reqs.filter(function (r) { return r.status === '대기'; }).length;
    var openReq = openReqId ? reqs.filter(function (r) { return r.id === openReqId; })[0] : null;

    function matchHeld(r) { if (!q) return true; var s = q.toLowerCase(); var g = (r.perms || [r.role]).join(' '); return ((r.mod || '') + ' ' + (r.product || '') + ' ' + (r.proc || '') + ' ' + (r.proj || '') + ' ' + g).toLowerCase().indexOf(s) >= 0; }
    function matchReq(r) { if (!q) return true; var s = q.toLowerCase(); var g = r.grants.map(function (x) { return x.proc + x.perm; }).join(' '); return (r.product + ' ' + g + ' ' + r.reason + ' ' + r.status).toLowerCase().indexOf(s) >= 0; }

    var heldRows = HOLD.filter(matchHeld);
    var reqRows = reqs.filter(matchReq);

    // EDS DataTable은 정렬 상태만 관리 → 실제 행 정렬은 소비자 몫(UI 킷과 동일 계약).
    function cmp(a, b) { if (a == null) a = ''; if (b == null) b = ''; return String(a).localeCompare(String(b), 'ko', { numeric: true }); }
    var HELD_SORT = {
      mod: function (r) { return r.mod; },
      target: function (r) { return r.mod === 'Equipment 로드맵' ? r.product + ' ' + r.proc : r.proj; },
      role: function (r) { return r.role || 'Member'; },
      at: function (r) { return r.at; }
    };
    var REQ_SORT = {
      target: function (r) { return targetText(r); },
      status: function (r) { return { 대기: 0, 승인: 1, 반려: 2 }[r.status]; },
      at: function (r) { return r.at; }
    };
    function applySort(rows, sort, map) {
      if (!sort || !map[sort.key]) return rows;
      var f = map[sort.key], dir = sort.dir === 'desc' ? -1 : 1;
      return rows.slice().sort(function (a, b) { return cmp(f(a), f(b)) * dir; });
    }
    heldRows = applySort(heldRows, heldSort, HELD_SORT);
    reqRows = applySort(reqRows, reqSort, REQ_SORT);

    var activeRows = tab === 'held' ? heldRows : reqRows;
    var pageN = +pageSize;
    var pageCount = Math.max(1, Math.ceil(activeRows.length / pageN));
    var curPage = Math.min(page, pageCount);
    var pagedHeld = tab === 'held' ? heldRows.slice((curPage - 1) * pageN, curPage * pageN) : heldRows;
    var pagedReq = tab === 'req' ? reqRows.slice((curPage - 1) * pageN, curPage * pageN) : reqRows;
    useEffect(function () { setPage(1); }, [q, pageSize]);

    // ── 보유 권한 컬럼: 모듈 · 대상 · 역할(뱃지) · 권한(텍스트) · 부여일 ──
    function targetCell(r) {
      if (r.mod === 'Equipment 로드맵') return h('span', { className: 'mp-target' }, h('span', { className: 'mp-prod' }, r.product), h('span', { className: 'mp-target__sep' }, '·'), h('span', { className: 'mp-proc' }, r.proc));
      return h('span', { className: 'mp-target' }, h('span', { className: 'mp-prod' }, r.proj));
    }
    // 역할은 상태가 아닌 범주값 → semantic 색 배정 근거 없음. 모든 역할(일반 포함) neutral 값 배지로 통일.
    function roleCell(r) {
      return h(Badge, { tone: 'neutral' }, r.role || 'Member');
    }
    // 권한: 텍스트만. 로드맵은 보유 perms, 프로젝트는 역할에서 파생(PL→조회·쓰기, 멤버→조회).
    var PROJ_PERM = { PM: 'View/Write · Manage', PL: 'View/Write', 멤버: 'View' };
    function permText(r) {
      var txt = r.perms ? r.perms.join('·') : (PROJ_PERM[r.role] || 'View');
      return h('span', { className: 'mp-permtext' }, txt);
    }
    var heldCols = [
      { key: 'mod', header: 'Module', width: 150, sortable: true, sticky: true, render: function (r) { return h('span', { className: 'mp-mod' }, r.mod); } },
      { key: 'target', header: 'Target', width: 320, sortable: true, render: targetCell },
      { key: 'role', header: 'Role', width: 130, sortable: true, render: roleCell },
      { key: 'perm', header: 'Permission', width: 220, render: permText },
      { key: 'at', header: 'Granted', width: 150, sortable: true, render: function (r) { return h('span', { className: 'mp-date' }, r.at); } }
    ];

    // ── 신청 현황 컬럼 ──
    function targetText(r) { var procs = {}; r.grants.forEach(function (g) { procs[g.proc] = 1; }); var ks = Object.keys(procs); return r.product + ' · ' + ks[0] + (ks.length > 1 ? ' +' + (ks.length - 1) : ''); }
    function reqPerms(r) { var seen = {}, out = []; r.grants.forEach(function (g) { if (!seen[g.perm]) { seen[g.perm] = 1; out.push(g.perm); } }); return out; }
    function statusBadge(s) { var tone = s === 'Approval' ? 'success' : s === '반려' ? 'danger' : 'warning'; return h(Badge, { variant: 'ghost', tone: tone }, s); }
    var reqCols = [
      { key: 'target', header: 'Target', width: 190, sortable: true, render: function (r) { return h('span', { className: 'mp-target' }, targetText(r), h('span', { className: 'mp-target__n' }, r.grants.length + ' items')); } },
      { key: 'perms', header: 'Permission', width: 150, render: function (r) { return permList(reqPerms(r)); } },
      { key: 'status', header: 'Status', width: 92, sortable: true, render: function (r) {
          if (r.status === '반려' && r.reject) return h(Tooltip, { content: 'Reason for rejection: ' + r.reject }, h('span', { className: 'mp-statuswrap' }, statusBadge(r.status), ic('information-circle', 12)));
          return statusBadge(r.status); } },
      { key: 'at', header: 'Requested', width: 104, sortable: true, render: function (r) { return h('span', { className: 'mp-date' }, r.at); } },
      { key: 'decided', header: 'Decided', width: 104, render: function (r) { return h('span', { className: 'mp-date' }, r.decidedAt || '—'); } }
    ];

    function onSubmit(res) {
      Store.submit(res);
      setModalOpen(false); setApprovedBanner(0); setTab('req'); setPage(1);
      showToast(res.count + ' permission request(s) submitted. Available once ' + clerkOf(res.grants[0].product) + ' coordinator approves.');
    }

    var Shell = window.ELMShell || {};
    var PR = window.ELMPermRequest || {};
    var tabs = [
      { value: 'held', label: 'Held permissions' },
      { value: 'req', label: 'Requests' }
    ];

    return h('div', { className: 'app has-topbar' },
      h(Shell.TopBar, { activeUtility: 'perm', onBrand: function () { location.hash = '#/home'; } }),
      h(Shell.ModuleRail, { activeKey: null, onSelect: function (k) { if (k === 'home') location.hash = '#/home'; else if (k === 'roadmap') location.hash = '#/product-roadmap'; } }),
      h('div', { className: 'main' }, h('main', { className: 'scroll' }, h('div', { className: 'mp-wrap' },
        h('div', { className: 'mp-phead' },
          h('div', { className: 'mp-phead__main' },
            h('h1', { className: 'mp-title font-heading-lg' }, 'My Permissions'),
            h('div', { className: 'mp-phead__sub' },
              h('span', { className: 'mp-who' }, h('span', { className: 'avt avt-sm' }, (ME2.name || ME.name).charAt(0)), (ME2.name || ME.name), h('span', { className: 'mp-who__dept' }, ME2.dept || ME.dept)),
              h('span', { className: 'mp-phead__sep', 'aria-hidden': 'true' }),
              h('span', null, h('b', null, HOLD.length), ' held'),
              pendingCount ? h('span', null, ' · ', h('b', null, pendingCount), ' pending') : null))),
        h('div', { className: 'mp-tabs' }, h(Tabs, { tabs: tabs, value: tab, onChange: function (v) { setApprovedBanner(0); setTab(v); setPage(1); } })),
        tab === 'held' && approvedBanner
          ? h('div', { className: 'mp-banner' }, h(SectionMessage, { variant: 'success' }, h('b', null, approvedBanner), ' permission(s) approved and added to held permissions.'))
          : (tab === 'held' && pendingCount
            ? h('div', { className: 'mp-banner' }, h(SectionMessage, { variant: 'info', actions: h('a', { href: '#', onClick: function (e) { e.preventDefault(); setTab('req'); } }, 'View requests') }, h('b', null, pendingCount), ' permission request(s) awaiting approval.'))
            : null),
        h('div', { className: 'mp-toolbar' },
          h('div', { className: 'mp-search' }, h(Input, { icon: 'search', value: q, onChange: setQ, placeholder: 'Search module · product · process' })),
          h('div', { className: 'mp-toolbar__act' }, h(Button, { variant: 'secondary', size: 'md', iconLeft: 'add', onClick: function () { openModal(null); } }, 'Request Permission'))),
        h('div', { className: 'mp-tablecard' }, h('div', { className: 'mp-tablescroll' },
          tab === 'held'
            ? h(DataTable, { className: 'mp-dt', columns: heldCols, rows: pagedHeld, rowKey: function (r, i) { return r.mod + (r.proc || r.proj) + i; }, sort: heldSort, onSortChange: setHeldSort, emptyTitle: 'No held permissions', emptyHint: 'Request the permissions you need.' })
            : h(DataTable, { className: 'mp-dt', columns: reqCols, rows: pagedReq, rowKey: function (r) { return r.id; }, sort: reqSort, onSortChange: setReqSort, onRowClick: function (r) { setOpenReq(r); }, emptyTitle: 'No requests', emptyHint: 'Use Request Permission to ask for a new one.' }))),
        h('div', { className: 'pg-bar' },
          h('div', { className: 'pg-bar__left' },
            h('span', { className: 'pg-count' }, activeRows.length + ' total'),
            h(Select, { className: 'sw-dd', size: 'sm', value: pageSize, onChange: function (v) { setPageSize(v); setPage(1); }, options: [{ value: '15', label: 'Show 15' }, { value: '30', label: 'Show 30' }, { value: '50', label: 'Show 50' }] })),
          h(Pagination, { page: curPage, total: pageCount, onChange: setPage }))
      ))),
      PR.RequestModal ? h(PR.RequestModal, { open: modalOpen, product: (modalCtx && modalCtx.product) || (C.PRODUCTS ? C.PRODUCTS[0] : 'Product A'), proc: (modalCtx && modalCtx.proc) || null, held: window.ELMMyGrants, onClose: function () { setModalOpen(false); }, onSubmit: onSubmit }) : null,
      SideSheet ? h(SideSheet, { open: !!openReq, onClose: function () { setOpenReq(null); }, title: 'Request Detail', width: 'var(--sheet-w-std)',
        footer: openReq ? h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-4)', width: '100%' } },
          openReq.status === '반려' ? h(Button, { variant: 'secondary', size: 'md', onClick: function () { setOpenReq(null); openModal({ product: openReq.product, proc: (openReq.grants[0] || {}).proc }); } }, 'Reapply') : null,
          h(Button, { variant: 'ghost', size: 'md', onClick: function () { setOpenReq(null); } }, 'Close')) : null },
        openReq ? h(React.Fragment, null,
          h('div', { className: 'ss-section' }, h('h3', { className: 'ss-section__title' }, 'Request Info'), h('div', { className: 'ss-proplist' },
            h('div', { className: 'ss-proplist__f' }, h('span', { className: 'ss-proplist__k font-label-sm' }, 'Status'), h('div', { className: 'ss-proplist__v font-label-md is-emphasis' }, statusBadge(openReq.status))),
            h('div', { className: 'ss-proplist__f' }, h('span', { className: 'ss-proplist__k font-label-sm' }, 'Product'), h('div', { className: 'ss-proplist__v font-label-md is-emphasis' }, openReq.product)),
            h('div', { className: 'ss-proplist__f is-full' }, h('span', { className: 'ss-proplist__k font-label-sm' }, 'Requested permissions'), h('div', { className: 'ss-proplist__v mp-ss-grants' }, openReq.grants.map(function (g, i) { return h('div', { className: 'mp-ss-grant', key: i }, h('span', { className: 'font-label-md is-emphasis' }, g.proc), permBadge(g.perm)); }))),
            h('div', { className: 'ss-proplist__f' }, h('span', { className: 'ss-proplist__k font-label-sm' }, 'Requested'), h('div', { className: 'ss-proplist__v font-label-md is-emphasis' }, openReq.at)),
            h('div', { className: 'ss-proplist__f is-full' }, h('span', { className: 'ss-proplist__k font-label-sm' }, 'Reason'), h('div', { className: 'ss-proplist__v font-label-md is-emphasis' }, openReq.reason)))),
          openReq.status === '대기'
            ? h('p', { className: 'mp-ss-pending font-label-sm' }, 'Awaiting review by ' + clerkOf(openReq.product) + ' coordinator.')
            : h('div', { className: 'mp-ss-group' },
                h('div', { className: 'ss-section__title' }, 'Approval Info'),
                h('div', { className: 'ss-proplist' },
                  h('div', { className: 'ss-proplist__f' }, h('span', { className: 'ss-proplist__k font-label-sm' }, 'Approver'), h('div', { className: 'ss-proplist__v font-label-md is-emphasis' }, (openReq.approver || '—') + (openReq.approver ? ' Pro' : ''))),
                  h('div', { className: 'ss-proplist__f' }, h('span', { className: 'ss-proplist__k font-label-sm' }, 'Decided'), h('div', { className: 'ss-proplist__v font-label-md is-emphasis' }, openReq.decidedAt || '—')),
                  h('div', { className: 'ss-proplist__f is-full' }, h('span', { className: 'ss-proplist__k font-label-sm' }, openReq.status === '반려' ? 'Reason for rejection' : 'Reason for approval'), h('div', { className: 'ss-proplist__v font-label-md is-emphasis' + (openReq.status === '반려' ? ' is-reject' : '') }, openReq.status === '반려' ? (openReq.reject || '—') : (openReq.decision || '—')))))
        ) : null) : null,
      toast ? h('div', { className: 'toast is-in', role: 'status' }, h('span', { className: 'toast-icon', 'aria-hidden': 'true' }, ic('status-success', 16)), h('span', { className: 'toast-msg' }, toast)) : null);
  }

  function mount(el) {
    var root = ReactDOM.createRoot(el);
    if (ReactDOM.flushSync) ReactDOM.flushSync(function () { root.render(h(App)); });
    else root.render(h(App));
    return root;
  }
  if (window.ELMSPA && window.ELMSPA.register) window.ELMSPA.register('my-permissions', mount);
  else mount(document.getElementById('app'));
})();
