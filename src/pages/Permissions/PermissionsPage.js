/* 권한 관리 (간사·관리자) — EDS React 프리미티브로 재작성.
   · 사용자 단위 통합 리스트(1인 1행) = DataTable. 역할 변경/이력 = 사용자 상세 사이드시트(SideSheet).
   · 제품·공정별 뷰 = 표(매트릭스). Product 역할 관리·Process 역할 관리는 동일한 섹션 UI를 쓰는 모달(RoleSection) — 흐름을 끊고 배정에 집중하는 작업이라 모달이 적합.
   · 역할 체계: 간사·분과장·전문위원(Product 단위) / 리더·담당·일반(Process 단위). 역할별 조회/쓰기는 고정값(담당·리더=조회·쓰기, 나머지=조회) — 보안만 그랜트별 별도 토글.
   · 삭제(회수) 액션 없음 — 유연한 대응·로그 무결성을 위해 활성화 토글로만 제어(단, 역할 관리 모달의 배정 제거는 예외 — 재배정이 목적인 명시적 관리 흐름). */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var GNB = E.GNB, DataTable = E.DataTable, Chip = E.Chip, Input = E.Input, Button = E.Button, Badge = E.Badge,
      Icon = E.Icon, Menu = E.Menu, Toggle = E.Toggle, Modal = E.Modal, Select = E.Select, SectionMessage = E.SectionMessage, Breadcrumb = E.Breadcrumb, SideSheet = E.SideSheet, Pagination = E.Pagination, Tooltip = E.Tooltip;
  var TODAY = '2026.06.18';
  // 적용 권한(조회·쓰기·보안) — 역할과 별개로 그랜트마다 다중 선택 가능한 값. 최소 1개는 유지.
  var PERM_DEFS = [{ key: 'read', label: 'View' }, { key: 'write', label: 'Write' }, { key: 'security', label: 'Security' }];
  // 조회·쓰기는 역할에 고정(칩은 비활성 표시로만 노출) — 보안은 역할과 별개로 그랜트마다 토글 가능.
  var ROLE_BASE_PERMS = { 'Coordinator': ['read'], 'Section Chief': ['read'], 'Advisor': ['read'], 'Member': ['read'], 'Lead': ['read', 'write'], 'Owner': ['read', 'write'] };
  var ROLE_SECURITY_DEFAULT = { 'Coordinator': true, 'Section Chief': true, 'Advisor': true };
  function basePerms(role) { return (ROLE_BASE_PERMS[role] || ['read']).slice(); }
  function defaultPerms(gr) { var p = basePerms(gr.role); if (ROLE_SECURITY_DEFAULT[gr.role]) p.push('security'); return p; }
  var h = React.createElement;
  var useState = React.useState, useEffect = React.useEffect, useRef = React.useRef;
  function R() { return window.ELMRoutes; }
  function href(p) { return R() ? R().href(p) : p; }
  function delayNav(p) { var u = href(p); setTimeout(function () { location.href = u; }, 80); }

  var PRODUCTS = (window.ELMCycles ? window.ELMCycles.PRODUCTS.slice() : ['Product A', 'Product B', 'Product C']);
  var ME = (window.ELMCycles && window.ELMCycles.ME) || 'Lee Ganza';
  function procsFor(product) { return (window.ELMCycles && window.ELMCycles.procsFor) ? window.ELMCycles.procsFor(product) : []; }
  var SCOPE_ALL = '전체';
  // 역할: product 단위(간사·분과장·전문위원) = "제품·역할" / proc 단위(리더·담당·일반) = "제품·공정·역할".
  // 일반은 단일 등급이며 인원마다 level('View'|'Write')을 따로 가짐(리더·담당과 달리 인원 수가 많을 수 있음).
  var ROLES = [
    { v: 'Coordinator', tone: 'primary', desc: 'Overall operations', scope: 'product', multi: false },
    { v: 'Section Chief', tone: 'primary', desc: 'Approval', scope: 'product', multi: false },
    { v: 'Advisor', tone: 'primary', desc: 'Review', scope: 'product', multi: true },
    { v: 'Lead', tone: 'success', desc: 'Process authoring lead', scope: 'proc', multi: false },
    { v: 'Owner', tone: 'success', desc: 'Process authoring owner', scope: 'proc', multi: true },
    { v: 'Member', tone: 'neutral', view: true, desc: 'View', scope: 'proc', multi: true }
  ];
  // 역할 변경 메뉴/필터/추가 모달에서 쓰는 평면 옵션
  var ROLE_OPTS = [];
  ROLES.forEach(function (r) { ROLE_OPTS.push({ role: r.v, label: r.v, desc: r.desc, scope: r.scope }); });
  function roleCfg(v) { for (var i = 0; i < ROLES.length; i++) if (ROLES[i].v === v) return ROLES[i]; return { v: v, tone: 'neutral', scope: 'proc' }; }
  function roleOrder(v) { for (var i = 0; i < ROLES.length; i++) if (ROLES[i].v === v) return i; return 9; }
  function roleLabel(gr) { return gr.role; }
  function roleBadge(gr, compact) {
    var c = roleCfg(gr.role);
    if (compact) return h(Badge, { tone: c.tone, className: 'pm-role' + (c.view ? ' pm-role--view' : '') }, roleLabel(gr));
    var lb = roleLabel(gr), scopeText = c.scope === 'product' ? gr.product : (gr.product + ' · ' + gr.proc);
    return h(Badge, { tone: c.tone, className: 'pm-role' + (c.view ? ' pm-role--view' : '') },
      scopeText, ' · ', h('span', { className: 'pm-role__role' }, lb));
  }
  function RoleCell(props) {
    var list = props.list;
    var wrapRef = useRef(null), probeRef = useRef(null);
    var s_v = useState(list.length), visible = s_v[0], setVisible = s_v[1];
    var s_h = useState(false), hover = s_h[0], setHover = s_h[1];
    useEffect(function () {
      function measure() {
        var wrap = wrapRef.current, probe = probeRef.current;
        if (!wrap || !probe) return;
        var avail = wrap.clientWidth, kids = probe.children;
        var used = 0, count = 0, moreW = 34, gap = 6;
        for (var i = 0; i < kids.length; i++) {
          var w = kids[i].offsetWidth;
          var reserve = (i < kids.length - 1) ? (moreW + gap) : 0;
          if (used + (count ? gap : 0) + w + reserve > avail) break;
          used += (count ? gap : 0) + w; count++;
        }
        setVisible(Math.max(1, count));
      }
      measure();
      var ro = window.ResizeObserver ? new ResizeObserver(measure) : null;
      if (ro && wrapRef.current) ro.observe(wrapRef.current);
      window.addEventListener('resize', measure);
      return function () { if (ro) ro.disconnect(); window.removeEventListener('resize', measure); };
    }, [list.length]);
    var hiddenCount = list.length - visible;
    return h('span', { className: 'pm-rolewrap', ref: wrapRef },
      h('span', { className: 'pm-role-probe', ref: probeRef, 'aria-hidden': 'true' }, list.map(function (gr) { return h('span', { key: gr.id }, roleBadge(gr)); })),
      list.slice(0, visible).map(function (gr) { return h('span', { key: gr.id }, roleBadge(gr)); }),
      hiddenCount > 0 ? h('span', { className: 'pm-more-wrap', onMouseEnter: function () { setHover(true); }, onMouseLeave: function () { setHover(false); } },
        h(Badge, { tone: 'neutral', className: 'pm-more-chip' }, '+' + hiddenCount),
        hover ? h('div', { className: 'pm-role-pop' }, list.map(function (gr) { return h('div', { className: 'pm-role-pop__row', key: gr.id }, roleBadge(gr)); })) : null) : null);
  }
  var DEPT = { 'Lee Ganza': 'Equipment Development Team', 'Kim Doyoon': 'Equipment Development Team', 'Park Minsu': 'Equipment Planning Team', 'Jung Woosung': 'Equipment Development Team', 'Yoon Seojun': 'Equipment Development Team', 'Shin Woojin': 'Process Technology Team', 'Choi Sunho': 'Equipment Development Team', 'Oh Jiho': 'Process Technology Team', 'Jang Haneul': 'Equipment Development Team', 'Seo Juwon': 'Process Technology Team', 'Kwon Narae': 'Quality Assurance Team', 'Jo Minji': 'Equipment Development Team', 'Han Jimin': 'Quality Assurance Team', 'Lim Jaehyun': 'Quality Assurance Team' };
  var TITLE = { 'Lee Ganza': 'EA', 'Yoon Seojun': 'Team Lead', 'Shin Woojin': 'Group Lead', 'Oh Jiho': 'Group Lead' };
  var PEOPLE = Object.keys(DEPT);

  var _seq = 1;
  function g(user, product, proc, role, active, since) { return { id: 'g' + (_seq++), user: user, product: product, proc: proc, role: role, active: active !== false, since: since }; }
  var GENPOOL = ['Lee Ganza', 'Jung Woosung', 'Shin Woojin', 'Choi Sunho', 'Oh Jiho', 'Jang Haneul', 'Seo Juwon', 'Kwon Narae', 'Jo Minji', 'Han Jimin', 'Lim Jaehyun', 'Park Minsu', 'Kim Doyoon', 'Yoon Seojun'];
  var PRODUCT_LEADS = { 'Product A': ['Lee Ganza', 'Jung Woosung', 'Shin Woojin'], 'Product B': ['Lee Ganza', 'Yoon Seojun', 'Choi Sunho'], 'Product C': ['Lee Ganza', 'Jung Woosung', 'Oh Jiho'] };
  function procLeadsFor(product) { return BASE_GRANTS.filter(function (x) { return x.product === product && (x.role === 'Lead' || x.role === 'Owner'); }).map(function (x) { return x.user; }); }
  function genPerm(product, proc, since) {
    var exclude = (PRODUCT_LEADS[product] || []).concat(procLeadsFor(product));
    var pool = GENPOOL.filter(function (u) { return exclude.indexOf(u) < 0; });
    var out = [];
    for (var i = 0; i < 11 && i < pool.length; i++) out.push(g(pool[i % pool.length], product, proc, 'Member', true, since));
    return out;
  }
  var BASE_GRANTS = [
    g('Lee Ganza', 'Product A', SCOPE_ALL, 'Coordinator', true, '2025.01.10 10:00'), g('Jung Woosung', 'Product A', SCOPE_ALL, 'Section Chief', true, '2025.01.10 10:00'),
    g('Shin Woojin', 'Product A', SCOPE_ALL, 'Advisor', true, '2025.02.01 14:32'),
    g('Jang Haneul', 'Product A', 'Process A-1', 'Lead', true, '2025.02.05 09:15'), g('Jo Minji', 'Product A', 'Process A-2', 'Owner', true, '2025.02.05 09:15'),
    g('Seo Juwon', 'Product A', 'Process A-4', 'Owner', true, '2025.02.05 09:15'), g('Kwon Narae', 'Product A', 'Process A-10', 'Owner', true, '2025.02.05 09:15'),
    g('Lee Ganza', 'Product B', SCOPE_ALL, 'Coordinator', true, '2024.11.20 11:20'), g('Yoon Seojun', 'Product B', SCOPE_ALL, 'Section Chief', true, '2024.11.20 11:20'),
    g('Choi Sunho', 'Product B', SCOPE_ALL, 'Advisor', true, '2025.01.15 16:05'), g('Jang Haneul', 'Product B', 'Process B-5', 'Lead', true, '2025.01.20 13:40'),
    g('Seo Juwon', 'Product B', 'Process B-8', 'Owner', true, '2025.01.20 13:40'), g('Han Jimin', 'Product B', 'Process B-11', 'Owner', true, '2025.01.20 13:40'),
    g('Jo Minji', 'Product B', 'Process B-6', 'Owner', false, '2025.01.20 13:40'),
    g('Lee Ganza', 'Product C', SCOPE_ALL, 'Coordinator', true, '2025.02.10 09:50'), g('Jung Woosung', 'Product C', SCOPE_ALL, 'Section Chief', true, '2025.02.10 09:50'),
    g('Oh Jiho', 'Product C', SCOPE_ALL, 'Advisor', true, '2025.03.01 09:04'), g('Kwon Narae', 'Product C', 'Process C-3', 'Lead', true, '2025.03.05 15:22'),
    g('Jang Haneul', 'Product C', 'Process C-12', 'Owner', true, '2025.03.05 15:22'), g('Han Jimin', 'Product C', 'Process C-15', 'Owner', true, '2025.03.05 15:22'),
    g('Seo Juwon', 'Product C', 'Process C-14', 'Owner', false, '2025.03.05 15:22'),
    g('Lim Jaehyun', 'Product A', 'Process A-5', 'Owner', true, '2025.03.10 10:00'), g('Lim Jaehyun', 'Product A', 'Process A-6', 'Owner', true, '2025.03.10 10:00'),
    g('Lim Jaehyun', 'Product A', 'Process A-7', 'Owner', true, '2025.03.10 10:00'), g('Lim Jaehyun', 'Product A', 'Process A-8', 'Owner', true, '2025.03.10 10:00'),
    g('Lim Jaehyun', 'Product A', 'Process A-9', 'Owner', true, '2025.03.10 10:00')
  ];
  var INIT_GRANTS = BASE_GRANTS.concat(genPerm('Product A', 'Process A-3', '2025.03.01 09:00')).concat(genPerm('Product A', 'Process A-1', '2025.02.20 09:00')).concat(genPerm('Product B', 'Process B-5', '2025.02.01 09:00'));
  var SEED_SEQ_MAX = _seq - 1;
  function idNum(gr) { return parseInt(gr.id.slice(1), 10); }
  function isNewGrant(gr) { return idNum(gr) > SEED_SEQ_MAX; }

  var FILTERS = [
    { key: 'product', label: 'Product', opts: PRODUCTS },
    { key: 'role', label: 'Role', opts: ROLE_OPTS.map(function (r) { return r.label; }) },
    { key: 'status', label: 'Status', opts: ['활성', '비활성'] }
  ];
  function prodOrder(p) { var i = PRODUCTS.indexOf(p); return i < 0 ? 99 : i; }
  function procOrder(p) { if (p === SCOPE_ALL) return -1; var m = /-(\d+)$/.exec(p); return m ? parseInt(m[1], 10) : 99; }
  function dateVal(s) { return s ? s.replace(/\./g, '') : ''; }

  function userCell(name) {
    var me = name === ME, title = TITLE[name];
    return h('span', { className: 'cyc-clerk' + (me ? ' is-me' : '') }, h('span', { className: 'avt avt-sm', 'aria-hidden': 'true' }, name.charAt(0)),
      h('span', { className: 'cyc-clerk__nm' }, name + ' Pro' + (title ? ' / ' + title : '')), me ? h('span', { className: 'cyc-me' }, 'Me') : null);
  }
  function procCell(proc) { if (proc === SCOPE_ALL) return h('span', { className: 'pm-scope-all' }, h('svg', { className: 'i12', 'aria-hidden': 'true' }, h('use', { href: '#i-grid' })), 'All processes'); return h('span', { className: 'pm-proc' }, proc); }

  // 사이드 내비는 전역 공통 Shell.SideRail(module:'roadmap')로 통합됨.
  function Rail(props) {
    return h(window.ELMShell.ModuleRail, { activeKey: props.navKey || 'roadmap',
      onSelect: function (k) { if (k === 'home') { props.onNav('home'); delayNav('ELM home.html'); } else if (k === 'roadmap') { props.onNav('roadmap'); delayNav('operator-cycles.html'); } } });
  }

  function App() {
    var s_c = useState(false), collapsed = s_c[0], setCollapsed = s_c[1];
    var s_nav = useState(null), navKey = s_nav[0], setNavKey = s_nav[1];
    var s_q = useState(''), q = s_q[0], setQ = s_q[1];
    var s_view = useState('user'), view = s_view[0], setView = s_view[1];
    var s_page = useState(1), page = s_page[0], setPage = s_page[1];
    var s_ps = useState('15'), pageSize = s_ps[0], setPageSize = s_ps[1];
    var s_g = useState(INIT_GRANTS), grants = s_g[0], setGrants = s_g[1];
    var s_p = useState([]), fProduct = s_p[0], setFProduct = s_p[1];
    var s_r = useState([]), fRole = s_r[0], setFRole = s_r[1];
    var s_s = useState([]), fStatus = s_s[0], setFStatus = s_s[1];
    var s_fo = useState(false), filterOpen = s_fo[0], setFilterOpen = s_fo[1];
    var s_add = useState(null), add = s_add[0], setAdd = s_add[1];
    var s_tp = useState(PRODUCTS[0]), treeProduct = s_tp[0], setTreeProduct = s_tp[1];
    var s_sel = useState(null), selProc = s_sel[0], setSelProc = s_sel[1];
    var s_texp = useState({}), texp = s_texp[0], setTexp = s_texp[1];
    function isExpanded(p) { return texp[p] !== false; }
    function toggleExpand(p, e) { e.stopPropagation(); var n = Object.assign({}, texp); n[p] = !isExpanded(p); setTexp(n); }
    useEffect(function () { if (fProduct.length && fProduct.indexOf(treeProduct) < 0) setTreeProduct(fProduct[0]); }, [fProduct]);
    var s_detail = useState(null), detailUser = s_detail[0], setDetailUser = s_detail[1];
    var s_et = useState(null), editTargetId = s_et[0], setEditTargetId = s_et[1];
    var s_ngerr = useState(''), newGrantErr = s_ngerr[0], setNewGrantErr = s_ngerr[1];
    var s_toast = useState(null), toast = s_toast[0], setToast = s_toast[1];
    var toastTimer = useRef();
    // 권한 상세 시트 드래프트 — 역할·보안·대상 변경·새 그랜트 추가를 실제 반영하지 않고 모아두었다가, 푸터 "저장"에서만 커밋.
    function draftInit() { return { role: {}, security: {}, target: {}, newGrants: [] }; }
    var s_draft = useState(draftInit), sdraft = s_draft[0], setSdraft = s_draft[1];
    function draftReset() { setSdraft(draftInit()); }
    function isDraftGrant(id) { return typeof id === 'string' && id.indexOf('draft') === 0; }
    var _draftSeq = useRef(1);
    var s_bl = useState(null), blToast = s_bl[0], setBlToast = s_bl[1];
    var blRef = useRef(null), blStart = useRef(0), blRemain = useRef(0);
    var s_blp = useState(false), blPaused = s_blp[0], setBlPaused = s_blp[1];
    function showBlToast(msg, tone) {
      setBlToast({ msg: msg, tone: tone || 'success', id: Date.now() });
      setBlPaused(false); clearTimeout(blRef.current);
      blRemain.current = 10000; blStart.current = Date.now();
      blRef.current = setTimeout(function () { setBlToast(null); }, 10000);
    }
    function pauseBlToast() { if (blPaused) return; clearTimeout(blRef.current); blRemain.current = Math.max(0, blRemain.current - (Date.now() - blStart.current)); setBlPaused(true); }
    function resumeBlToast() { if (!blPaused) return; blStart.current = Date.now(); blRef.current = setTimeout(function () { setBlToast(null); }, blRemain.current); setBlPaused(false); }
    var s_perm = useState({}), permOverrides = s_perm[0], setPermOverrides = s_perm[1];
    function effPerms(gr) { return permOverrides[gr.id] || defaultPerms(gr); }
    function draftSetRole(row, role) {
      if (isDraftGrant(row.id)) { setSdraft(function (d) { return Object.assign({}, d, { newGrants: d.newGrants.map(function (x) { return x.id === row.id ? Object.assign({}, x, { role: role }) : x; }) }); }); return; }
      setSdraft(function (d) { var n = Object.assign({}, d.role); n[row.id] = role; return Object.assign({}, d, { role: n }); });
    }
    function draftSecurityOn(row) {
      if (isDraftGrant(row.id)) return !!row.security;
      return Object.prototype.hasOwnProperty.call(sdraft.security, row.id) ? sdraft.security[row.id] : effPerms(row).indexOf('security') >= 0;
    }
    function draftToggleSecurity(row) {
      var next = !draftSecurityOn(row);
      if (isDraftGrant(row.id)) { setSdraft(function (d) { return Object.assign({}, d, { newGrants: d.newGrants.map(function (x) { return x.id === row.id ? Object.assign({}, x, { security: next }) : x; }) }); }); return; }
      setSdraft(function (d) { var n = Object.assign({}, d.security); n[row.id] = next; return Object.assign({}, d, { security: n }); });
    }
    function draftSetTarget(row, product, proc) {
      var pool = grants.concat(sdraft.newGrants).filter(function (x) { return x.id !== row.id; });
      var dup = pool.some(function (x) {
        var xRole = isDraftGrant(x.id) ? x.role : (sdraft.role[x.id] || x.role);
        var xTgt = isDraftGrant(x.id) ? { product: x.product, proc: x.proc } : (sdraft.target[x.id] || { product: x.product, proc: x.proc });
        return x.user === row.user && xTgt.product === product && xTgt.proc === proc && xRole === row.role;
      });
      if (dup) { setNewGrantErr('This permission already exists. Change the role.'); return; }
      setNewGrantErr('');
      if (isDraftGrant(row.id)) { setSdraft(function (d) { return Object.assign({}, d, { newGrants: d.newGrants.map(function (x) { return x.id === row.id ? Object.assign({}, x, { product: product, proc: proc }) : x; }) }); }); return; }
      setSdraft(function (d) { var n = Object.assign({}, d.target); n[row.id] = { product: product, proc: proc }; return Object.assign({}, d, { target: n }); });
    }
    function showToast(html, undoFn) { setToast({ html: html, undoFn: undoFn }); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(function () { setToast(null); }, undoFn ? 6000 : 3800); }

    function getF(key) { return key === 'product' ? fProduct : key === 'role' ? fRole : fStatus; }
    function setF(key, val) { (key === 'product' ? setFProduct : key === 'role' ? setFRole : setFStatus)(val); }
    function toggleFilter(key, v) { if (v === '__all') return setF(key, []); var cur = getF(key); setF(key, cur.indexOf(v) >= 0 ? cur.filter(function (x) { return x !== v; }) : cur.concat([v])); }
    function clearFilters() { setFProduct([]); setFRole([]); setFStatus([]); }
    var totalActive = fProduct.length + fRole.length + fStatus.length;

    function passFilters(gr) {
      if (fProduct.length && fProduct.indexOf(gr.product) < 0) return false;
      if (fRole.length && fRole.indexOf(roleLabel(gr)) < 0) return false;
      if (fStatus.length) { var st = gr.active ? '활성' : '비활성'; if (fStatus.indexOf(st) < 0) return false; }
      if (q) { var s = q.toLowerCase(); if ((gr.user + ' ' + (DEPT[gr.user] || '') + ' ' + gr.product + ' ' + gr.proc + ' ' + roleLabel(gr)).toLowerCase().indexOf(s) < 0) return false; }
      return true;
    }
    var filtered = grants.filter(passFilters);
    useEffect(function () { setPage(1); }, [q, fProduct, fRole, fStatus, pageSize, view]);

    // 변경 이력(사이드시트) — 시드 없이 메모리에만 누적(데모용). 사용자별 최근순.
    var s_log = useState(function () { return INIT_GRANTS.map(function (gr) { return { id: 'seed' + gr.id, user: gr.user, at: gr.since, who: ME + ' Pro', kind: 'success', text: scopeText(gr) + ' role ' + gr.role + ' granted.', hi: gr.role }; }); }), log = s_log[0], setLog = s_log[1];
    function scopeText(gr) { return gr.proc === SCOPE_ALL ? gr.product : gr.product + ' · ' + gr.proc; }
  function relTime(atStr) {
    var d = new Date(atStr.replace(/\./g, '-').replace(' ', 'T'));
    var now = new Date(TODAY.replace(/\./g, '-') + 'T12:00');
    var mins = Math.round((now - d) / 60000);
    if (mins < 1) return 'just now'; if (mins < 60) return mins + 'm ago';
    var hrs = Math.round(mins / 60); if (hrs < 24) return hrs + 'h ago';
    var days = Math.round(hrs / 24); return days + 'd ago';
  }
    function pushLog(user, text, kind, hi) { setLog(function (L) { return [{ id: 'h' + Date.now() + Math.random(), user: user, at: TODAY + ' ' + new Date().toTimeString().slice(0, 5), who: ME + ' Pro', kind: kind || '', text: text, hi: hi || null }].concat(L); }); }
    function histText(e) {
      if (!e.hi) return e.text;
      var i = e.text.indexOf(e.hi); if (i < 0) return e.text;
      return [e.text.slice(0, i), h('b', { key: 'hi', style: { fontWeight: 500 } }, e.hi), e.text.slice(i + e.hi.length)];
    }
    function historyForUser(user) { return log.filter(function (e) { return e.user === user; }).sort(function (a, b) { return a.at < b.at ? 1 : a.at > b.at ? -1 : 0; }); }
    // 보안만 단독 토글 가능(조회·쓰기는 역할 고정) — 실제 반영은 사이드시트 드래프트(저장)가 담당.
    // 상세 시트 인라인 권한 추가 행 — 저장 전까지는 드래프트(sdraft.newGrants)에만 존재.
    function openNewGrant(user) {
      var p = PRODUCTS[0], proc = procsFor(p)[0] || SCOPE_ALL;
      var id = 'draft' + (_draftSeq.current++);
      var gr = { id: id, user: user, product: p, proc: proc, role: 'Owner', active: true, since: TODAY, security: false };
      setSdraft(function (d) { return Object.assign({}, d, { newGrants: d.newGrants.concat([gr]) }); });
      setEditTargetId(id); setNewGrantErr('');
    }
    function cancelSheet() { draftReset(); setEditTargetId(null); setNewGrantErr(''); setDetailUser(null); }
    function saveSheet() {
      var roleIds = Object.keys(sdraft.role), secIds = Object.keys(sdraft.security), tgtIds = Object.keys(sdraft.target);
      var hasChanges = roleIds.length || secIds.length || tgtIds.length || sdraft.newGrants.length;
      if (!hasChanges) { cancelSheet(); return; }
      var origById = {}; grants.forEach(function (x) { origById[x.id] = x; });
      if (roleIds.length || tgtIds.length) {
        setGrants(function (G) { return G.map(function (x) {
          var patch = {};
          if (sdraft.role[x.id] && sdraft.role[x.id] !== x.role) patch.role = sdraft.role[x.id];
          if (sdraft.target[x.id]) { patch.product = sdraft.target[x.id].product; patch.proc = sdraft.target[x.id].proc; }
          return Object.keys(patch).length ? Object.assign({}, x, patch) : x;
        }); });
      }
      if (secIds.length) {
        setPermOverrides(function (P) {
          var n = Object.assign({}, P);
          secIds.forEach(function (id) {
            var gr = origById[id]; if (!gr) return;
            var role = sdraft.role[id] || gr.role, base = basePerms(role);
            if (sdraft.security[id]) base.push('security');
            n[id] = base;
          });
          return n;
        });
      }
      if (sdraft.newGrants.length) {
        setGrants(function (G) { return G.concat(sdraft.newGrants.map(function (x) { var c = Object.assign({}, x); delete c.security; return c; })); });
        setPermOverrides(function (P) {
          var n = Object.assign({}, P);
          sdraft.newGrants.forEach(function (x) { var base = basePerms(x.role); if (x.security) base.push('security'); n[x.id] = base; });
          return n;
        });
      }
      var count = 0, msgs = [];
      roleIds.forEach(function (id) { var gr = origById[id]; if (gr && gr.role !== sdraft.role[id]) { var t = gr.user + ' Pro’s ' + scopeText(gr) + ' role changed ' + gr.role + ' → ' + sdraft.role[id] + '.'; pushLog(gr.user, scopeText(gr) + ' role changed ' + gr.role + ' → ' + sdraft.role[id] + '.', '', sdraft.role[id]); msgs.push(t); count++; } });
      secIds.forEach(function (id) { var gr = origById[id]; if (gr) { var scope = scopeText(Object.assign({}, gr, sdraft.target[id] || {})); var t = gr.user + ' Pro’s security permission for ' + scope + ' was ' + (sdraft.security[id] ? 'granted' : 'revoked') + '.'; pushLog(gr.user, 'Security permission for ' + scope + ' was ' + (sdraft.security[id] ? 'granted' : 'revoked') + '.', '', 'Security'); msgs.push(t); count++; } });
      tgtIds.forEach(function (id) { if (!sdraft.role[id]) { var gr = origById[id]; if (gr) { var scope2 = scopeText(Object.assign({}, gr, sdraft.target[id])); var t = gr.user + ' Pro’s permission target changed to ' + scope2 + '.'; pushLog(gr.user, 'Target changed to ' + scope2 + '.', ''); msgs.push(t); count++; } } });
      sdraft.newGrants.forEach(function (gr) { var t = gr.user + ' Pro was granted the ' + gr.role + ' role for ' + scopeText(gr) + '.'; pushLog(gr.user, gr.role + ' role granted for ' + scopeText(gr) + '.', 'success', gr.role); msgs.push(t); count++; });
      var blMsg = msgs.length === 1 ? msgs[0] : (count + ' changes saved — ' + msgs.join(' · '));
      showBlToast(blMsg, 'success');
      draftReset(); setEditTargetId(null); setNewGrantErr(''); setDetailUser(null);
    }
    function deleteGrant(id) {
      var gr = grants.filter(function (x) { return x.id === id; })[0]; if (!gr) return;
      setGrants(function (G) { return G.filter(function (x) { return x.id !== id; }); });
      pushLog(gr.user, gr.role + ' role deleted for ' + scopeText(gr) + '.', 'danger', gr.role);
      showToast('Deleted the <b>' + gr.role + '</b> role for <b>' + gr.user + ' Pro</b> (' + scopeText(gr) + ').', function () { setGrants(function (G) { return G.concat([gr]); }); });
    }
    // 액션
    function toggleActive(id) { var gr = grants.filter(function (x) { return x.id === id; })[0]; if (gr) pushLog(gr.user, scopeText(gr) + ' permission ' + (gr.active ? 'deactivated' : 'activated') + '.', gr.active ? 'warning' : 'success'); setGrants(function (G) { return G.map(function (x) { return x.id === id ? Object.assign({}, x, { active: !x.active }) : x; }); }); }
    function setUserActive(name, active) { pushLog(name, 'All held permissions ' + (active ? 'activated' : 'deactivated') + '.', active ? 'success' : 'warning'); setGrants(function (G) { return G.map(function (x) { return x.user === name ? Object.assign({}, x, { active: active }) : x; }); }); }
    function changeRole(id, role) { var gr = grants.filter(function (x) { return x.id === id; })[0]; if (!gr || gr.role === role) return; var old = roleLabel(gr); setGrants(function (G) { return G.map(function (x) { return x.id === id ? Object.assign({}, x, { role: role }) : x; }); }); pushLog(gr.user, scopeText(gr) + ' role changed ' + old + ' → ' + role + '.', '', role); showToast('Changed <b>' + gr.user + ' Pro</b>’s role from <b>' + old + '</b> to <b>' + role + '</b>.'); }
    // 제품·공정별 뷰 우측 패널 — 배정된 사람을 사용자별 뷰와 동일한 표(사용자·소속·역할·최근 업데이트·활성화)로 표기.
    // 배정 추가는 상단 툴바 "권한 추가"로 통일 — 표 안 인라인 추가 행은 두지 않는다.
    function scopeRoleOpts(scopeRoleNames) { return ROLE_OPTS.filter(function (o) { return scopeRoleNames.indexOf(o.role) >= 0; }); }
    function assignTable(list, scopeRoleNames, product, proc, key) {
      var roleOpts = scopeRoleOpts(scopeRoleNames);
      function scopedMenu(gr) {
        return h(Menu, { align: 'start', width: 220,
          trigger: h('button', { className: 'pm-rolebtn', type: 'button', 'aria-haspopup': 'true', title: 'Change role' }, roleBadge(gr, true), h('svg', { className: 'i12 pm-rolebtn__ic', 'aria-hidden': 'true' }, h('use', { href: '#i-chevron-down' }))),
          items: roleOpts.map(function (r) { return { label: h('span', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' } }, h('span', null, r.role), h('span', { className: 'pm-menu-desc' }, r.desc)), active: r.role === gr.role, onSelect: function () { changeRole(gr.id, r.role); } }; }) });
      }
      var cols = [
        { key: 'user', header: 'User', width: 160, sticky: true, render: function (row) { return userCell(row.user); } },
        { key: 'dept', header: 'Department', width: 100, render: function (row) { return h('span', { className: 'pm-dept' }, DEPT[row.user] || ''); } },
        { key: 'role', header: 'Role', width: 320, render: function (row) { return scopedMenu(row); } },
        { key: 'updated', header: 'Last updated', width: 128, render: function (row) { return h('span', { className: 'cyc-date' }, row.since || ''); } },
        { key: 'active', header: 'Account active', width: 96, render: function (row) { return h('div', { className: 'pm-tglwrap', onClick: function (e) { e.stopPropagation(); } }, h(Toggle, { on: row.active, onChange: function () { toggleActive(row.id); }, label: row.active ? 'Active' : 'Inactive' })); } }
      ];
      return h('div', { className: 'cyc-tablescroll' }, h(DataTable, { className: 'pm-dt', columns: cols, rows: list, rowKey: function (r) { return r.id; }, emptyTitle: 'No assigned members', emptyHint: 'Use “Add User” above to add an assignment.' }));
    }

    // ── 사용자 단위 집계 ──
    function buildUsers() {
      var map = {};
      filtered.forEach(function (gr) { var u = map[gr.user] || (map[gr.user] = { user: gr.user, grants: [] }); u.grants.push(gr); });
      function minRole(u) { return u.grants.reduce(function (m, gr) { return Math.min(m, roleOrder(gr.role)); }, 9); }
      return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return minRole(a) - minRole(b) || a.user.localeCompare(b.user, 'ko'); });
    }
    function lastUpdated(u) { return u.grants.reduce(function (m, gr) { return dateVal(gr.since) > dateVal(m) ? gr.since : m; }, ''); }
    function sortedGrants(u) { return u.grants.slice().sort(function (a, b) { var an = isNewGrant(a), bn = isNewGrant(b); if (an && bn) return idNum(a) - idNum(b); if (an) return 1; if (bn) return -1; return roleOrder(a.role) - roleOrder(b.role) || prodOrder(a.product) - prodOrder(b.product) || procOrder(a.proc) - procOrder(b.proc); }); }

    function roleMenu(gr) {
      return h(Menu, { align: 'start', width: 248,
        trigger: h('button', { className: 'pm-rolebtn', type: 'button', 'aria-haspopup': 'true', title: 'Change role' }, roleBadge(gr, true), h('svg', { className: 'i12 pm-rolebtn__ic', 'aria-hidden': 'true' }, h('use', { href: '#i-chevron-down' }))),
        items: [{ groupLabel: 'Select role' }].concat(ROLE_OPTS.map(function (r) { return { label: h('span', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' } }, h('span', null, r.role), h('span', { className: 'pm-menu-desc' }, r.desc)), active: r.role === gr.role, onSelect: function () { changeRole(gr.id, r.role); } }; })) });
    }

    // ── 역할 컬럼: 열 너비에 맞는 만큼 뱃지를 모두 나열, 넘치면 +N — 호버 시 전체 스캔 팝업 ──
    function roleCell(u) { return h(RoleCell, { list: sortedGrants(u) }); }

    var cols = [
      { key: 'user', header: 'User', width: 160, sticky: true, render: function (u) { return userCell(u.user); } },
      { key: 'dept', header: 'Department', width: 100, render: function (u) { return h('span', { className: 'pm-dept' }, DEPT[u.user] || ''); } },
      { key: 'role', header: 'Role', width: 320, render: function (u) { return roleCell(u); } },
      { key: 'updated', header: 'Last updated', width: 128, render: function (u) { return h('span', { className: 'cyc-date' }, lastUpdated(u)); } },
      { key: 'active', header: 'Account active', width: 96, render: function (u) {
        var all = u.grants.every(function (x) { return x.active; }), some = u.grants.some(function (x) { return x.active; });
        return h('div', { className: 'pm-tglwrap', onClick: function (e) { e.stopPropagation(); } }, h(Toggle, { on: all, onChange: function () { setUserActive(u.user, !all); }, label: all ? 'Active' : some ? 'Partial' : 'Inactive' }));
      } }
    ];

    // ── 권한 추가 모달 (역할 scope에 따라 적용 범위 자동 결정) ──
    function openAdd() { setAdd({ user: '', uq: '', product: PRODUCTS[0], role: 'Owner', procs: {} }); }
    var closeAdd = useRef(function () { setAdd(null); }).current;
    function addUserResults() { var q = (add.uq || '').trim(); if (!q) return []; return PEOPLE.filter(function (p) { return p.indexOf(q) >= 0 || (DEPT[p] || '').indexOf(q) >= 0; }); }
    function selectedProcs() { return Object.keys(add.procs).filter(function (k) { return add.procs[k]; }); }
    function addScope() { return roleCfg(add.role).scope; }
    function commitAdd() {
      var scope = addScope(); var ok = add.user && add.product && (scope === 'product' || selectedProcs().length > 0); if (!ok) return;
      var today = '2026.06.18', made = [];
      if (scope === 'product') made.push(g(add.user, add.product, SCOPE_ALL, add.role, true, today));
      else selectedProcs().forEach(function (pr) { var dup = grants.some(function (x) { return x.user === add.user && x.product === add.product && x.proc === pr && x.role === add.role; }); if (!dup) made.push(g(add.user, add.product, pr, add.role, true, today)); });
      var u = add.user, n = made.length; setGrants(grants.concat(made)); setAdd(null);
      showToast('<b>' + u + ' Pro</b> was granted <b>' + n + '</b> permission(s).', function () { setGrants(function (G) { return G.filter(function (x) { return made.indexOf(x) < 0; }); }); setToast(null); });
    }
    var addValid = add && add.user && add.product && (addScope() === 'product' || selectedProcs().length > 0);
    var addCount = add ? (addScope() === 'product' ? 1 : selectedProcs().length) : 0;

    // ── pills ──
    var pills = [];
    FILTERS.forEach(function (f) { getF(f.key).forEach(function (v) { pills.push(h(Chip, { type: 'removable', className: 'cyc-pill', key: f.key + v, onRemove: function () { setF(f.key, getF(f.key).filter(function (x) { return x !== v; })); } }, h('span', { className: 'cyc-pill__lb' }, f.label), v)); }); });

    // ── 제품·공정별 뷰 — 좌: Process 리스트(배정 현황 요약) / 우: 선택 항목 역할 배정(인라인 패널, 모달 없이 즉시 편집) ──
    var PROD_ROLES = ROLES.filter(function (r) { return r.scope === 'product'; }).map(function (r) { return r.v; });
    function coverage(product) {
      var procs = procsFor(product), total = procs.length;
      var leaderOn = procs.filter(function (pr) { return grants.some(function (x) { return x.product === product && x.proc === pr && x.role === 'Lead' && x.active; }); }).length;
      var ownerOn = procs.filter(function (pr) { return grants.some(function (x) { return x.product === product && x.proc === pr && x.role === 'Owner' && x.active; }); }).length;
      return { total: total, leaderOn: leaderOn, ownerOn: ownerOn };
    }
    function procRow(product, pr) {
      var gs = grants.filter(function (x) { return x.product === product && x.proc === pr; });
      return { proc: pr, leaderOn: gs.some(function (x) { return x.role === 'Lead' && x.active; }), ownerN: gs.filter(function (x) { return x.role === 'Owner'; }).length, generalN: gs.filter(function (x) { return x.role === 'Member'; }).length };
    }

    var rows = buildUsers();
    var PAGE_SIZE = +pageSize;
    var pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    var curPage = Math.min(page, pageCount);
    var pagedRows = rows.slice((curPage - 1) * PAGE_SIZE, curPage * PAGE_SIZE);
    var du = detailUser ? rows.filter(function (u) { return u.user === detailUser; })[0] : null;
    if (!du && detailUser) { var g0 = grants.filter(function (x) { return x.user === detailUser; }); du = g0.length ? { user: detailUser, grants: g0 } : null; }
    // 제품·공정별 뷰 인라인 패널용 데이터
    var tpGrants = grants.filter(function (x) { return x.product === treeProduct && roleCfg(x.role).scope === 'product'; });
    var prGrants = selProc ? grants.filter(function (x) { return x.product === treeProduct && x.proc === selProc && roleCfg(x.role).scope === 'proc'; }) : [];

    return h('div', { className: 'app has-topbar' },
      h((window.ELMShell || {}).TopBar, { onBrand: function () { delayNav('ELM home.html'); } }),
      h(Rail, { navKey: navKey, onNav: setNavKey }),
      h((window.ELMShell || {}).SideRail, { module: 'roadmap', active: { key: 'permissions' } }),
      h('div', { className: 'main' }, h('main', { className: 'scroll' }, h('div', { className: 'cyc-wrap' },
        h('div', { className: 'cyc-phead' }, h('div', { className: 'cyc-phead__main' }, h('h1', { className: 'cyc-phead__title font-heading-lg' }, 'Permission Management'))),
        h('div', { className: 'cyc-toolbar' },
          h('div', { className: 'cyc-toolbar__left' },
            h('div', { className: 'seg', role: 'tablist' },
              h('button', { type: 'button', className: 'seg-item font-label-md' + (view === 'user' ? ' active' : ''), role: 'tab', 'aria-selected': String(view === 'user'), onClick: function () { setView('user'); } }, 'By user'),
h('button', { type: 'button', className: 'seg-item font-label-md' + (view === 'tree' ? ' active' : ''), role: 'tab', 'aria-selected': String(view === 'tree'), onClick: function () { setView('tree'); } }, 'By product/process')),
            h('div', { className: 'cyc-search' }, h(Input, { icon: 'search', value: q, onChange: setQ, placeholder: 'Search user · product · process' })),
            h('div', { className: 'cyc-filter' + (filterOpen ? ' is-open' : '') },
              h(Button, { variant: 'tertiary', size: 'md', className: 'cyc-filter__btn', selected: filterOpen || totalActive > 0, iconLeft: 'filter', 'aria-haspopup': 'true', 'aria-expanded': String(filterOpen), onClick: function () { setFilterOpen(!filterOpen); } }, 'Filter'),
              filterOpen ? h('div', { className: 'cyc-filter__panel' }, FILTERS.map(function (f) { var sel = getF(f.key), none = sel.length === 0; return h('div', { className: 'cyc-fgroup', key: f.key }, h('span', { className: 'cyc-fgroup__lb' }, f.label), h('div', { className: 'chip-group' }, h(Chip, { selected: none, onClick: function () { toggleFilter(f.key, '__all'); } }, 'All'), f.opts.map(function (o) { var on = sel.indexOf(o) >= 0; return h(Chip, { key: o, selected: on, onClick: function () { toggleFilter(f.key, o); } }, o); }))); })) : null),
            totalActive ? h(Button, { variant: 'ghost', size: 'sm', className: 'cyc-clear pm-clear', iconLeft: 'refresh', onClick: clearFilters }, 'Reset') : null,
            totalActive ? h('span', { className: 'nbdg inline cyc-fcount' }, totalActive > 99 ? '99+' : totalActive) : null,
            totalActive ? h('span', { className: 'cyc-pillsep', 'aria-hidden': 'true' }) : null,
            h('div', { className: 'cyc-pills pm-pills' }, pills)),
          h('div', { className: 'cyc-toolbar__right' }, h(Button, { variant: 'secondary', size: 'md', iconLeft: 'add', onClick: openAdd }, 'Add User'))),
        view === 'user' ? h('div', { className: 'cyc-tablecard' }, h('div', { className: 'cyc-tablescroll' },
            h(DataTable, { className: 'pm-dt', columns: cols, rows: pagedRows, rowKey: function (u) { return u.user; }, emptyTitle: 'No permissions match your filters', emptyHint: 'Try changing your filters or search.',
              onRowClick: function (u) { setDetailUser(u.user); },
              rowActions: function (u) { return h('button', { className: 'dt-row-action', type: 'button', 'aria-label': 'More', title: 'More', onClick: function (e) { e.stopPropagation(); setDetailUser(u.user); } }, h('svg', { className: 'i16', 'aria-hidden': 'true' }, h('use', { href: '#i-show-more-horizontal' }))); } })))
          : h('div', { className: 'pm-md' },
              h('div', { className: 'pm-md-body' },
                h('div', { className: 'cyc-tablecard pm-tree-card' },
                  h('div', { className: 'pm-md-list pm-tree' },
                  PRODUCTS.map(function (p) {
                    var cov = coverage(p), open = isExpanded(p);
                    function selectProd() { setTreeProduct(p); setSelProc(null); toggleExpand(p, { stopPropagation: function () {} }); }
                    return h('div', { className: 'pm-tree-node', key: p },
                      h('div', { className: 'pm-tree-row pm-tree-row--prod' + (treeProduct === p && selProc === null ? ' is-active' : ''), tabIndex: 0, role: 'button', onClick: selectProd, onKeyDown: function (e) { if (e.key === 'Enter' || e.key === ' ') selectProd(); } },
                        h('span', { className: 'pm-tree-toggle' + (open ? ' is-open' : ''), 'aria-hidden': 'true' },
                          h('svg', { className: 'i16', 'aria-hidden': 'true' }, h('use', { href: '#i-chevron-down' }))),
                        h('span', { className: 'pm-tree-row__name font-label-md' }, p)),
                      open ? h('div', { className: 'pm-tree-children' }, procsFor(p).map(function (pr) {
                        var pc = procRow(p, pr);
                        return h('div', { className: 'pm-tree-leaf', key: pr },
                          h('button', { type: 'button', className: 'pm-tree-row pm-tree-row--proc' + (treeProduct === p && selProc === pr ? ' is-active' : ''), onClick: function () { setTreeProduct(p); setSelProc(pr); } },
                            h('span', { className: 'pm-tree-row__name font-label-md' }, pr)));
                      })) : null);
                  }))),
                h('div', { className: 'cyc-tablecard' },
                  selProc === null
                    ? assignTable(tpGrants, PROD_ROLES, treeProduct, SCOPE_ALL, 'prod|' + treeProduct)
                    : assignTable(prGrants, ROLES.filter(function (r) { return r.scope === 'proc'; }).map(function (r) { return r.v; }), treeProduct, selProc, 'proc|' + treeProduct + '|' + selProc))))
        ,
        view === 'user' ? h('div', { className: 'pg-bar' },
          h('div', { className: 'pg-bar__left' },
            h('span', { className: 'pg-count' }, rows.length + ' total'),
            h(Select, { className: 'sw-dd', size: 'sm', value: pageSize, onChange: function (v) { setPageSize(v); setPage(1); }, options: [{ value: '15', label: 'Show 15' }, { value: '30', label: 'Show 30' }, { value: '50', label: 'Show 50' }] })),
          h(Pagination, { page: curPage, total: pageCount, onChange: setPage })) : null
      ))),
      // 권한 추가 모달
      add ? h(Modal, { open: true, onClose: closeAdd, size: 'md', title: 'Add User', className: 'pm-modal',
        footer: h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' } },
          h('div', { style: { display: 'flex', gap: 'var(--space-4)' } }, h(Button, { variant: 'ghost', size: 'md', onClick: closeAdd }, 'Cancel'), h(Button, { variant: 'secondary', size: 'md', onClick: commitAdd }, 'Add User'))) },
        h('div', { className: 'cd-modalform pm-form' },
          h('div', { className: 'fld' }, h('label', { className: 'fl font-label-sm' }, 'User', h('span', { className: 'req' }, '*')),
            add.user
              ? h('div', { className: 'pm-user-picked' }, h('span', { className: 'pm-user-picked__name font-label-md' }, add.user + ' Pro · ' + DEPT[add.user]), h(Button, { variant: 'ghost', size: 'sm', onClick: function () { setAdd(Object.assign({}, add, { user: '', uq: '' })); } }, 'Change'))
              : h('div', { className: 'pm-user-search' },
                  h(Input, { icon: 'search', value: add.uq, onChange: function (v) { setAdd(Object.assign({}, add, { uq: v })); }, placeholder: 'Search by name or department' }),
                  h('div', { className: 'pm-user-results' }, add.uq.trim() ? (addUserResults().length ? addUserResults().map(function (p) { return h('button', { type: 'button', key: p, className: 'pm-user-result', onClick: function () { setAdd(Object.assign({}, add, { user: p, uq: '' })); } }, h('span', { className: 'pm-user-result__name font-label-md' }, p), h('span', { className: 'pm-user-result__dept font-label-sm' }, DEPT[p])); }) : h('div', { className: 'pm-user-empty font-label-sm' }, 'No results.')) : h('div', { className: 'pm-user-empty font-label-sm' }, 'Enter a name or department to search.'))))
        )) : null,
      // 사용자 상세 사이드시트 — 조회 + 역할 변경/활성 토글(회수·삭제 없음)
      h(SideSheet, { open: !!du, onClose: cancelSheet, title: 'Permission Detail', width: 'var(--sheet-w-wide)', className: 'pm-sheet',
        footer: h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-4)', width: '100%' } },
          h(Button, { variant: 'ghost', size: 'md', onClick: cancelSheet }, 'Cancel'),
          h(Button, { variant: 'secondary', size: 'md', onClick: saveSheet }, 'Save')) },
        du ? (function () {
          var duGrants = sortedGrants(du), duAllActive = duGrants.every(function (x) { return x.active; });
          var hist = historyForUser(du.user);
          var grantRows = duGrants.map(function (gr) {
            var role = isDraftGrant(gr.id) ? gr.role : (sdraft.role[gr.id] || gr.role);
            var tgt = isDraftGrant(gr.id) ? { product: gr.product, proc: gr.proc } : (sdraft.target[gr.id] || { product: gr.product, proc: gr.proc });
            return Object.assign({}, gr, { role: role, product: tgt.product, proc: tgt.proc });
          }).concat(sdraft.newGrants.filter(function (x) { return x.user === du.user; }));
          var grantCols = [
            { key: 'scope', header: 'Scope', width: 56, render: function (gr) { return h(Badge, { tone: 'neutral' }, roleCfg(gr.role).scope === 'product' ? 'Product' : 'Process'); } },
            { key: 'target', header: 'Target', width: 158, render: function (gr) {
              if (gr.id === editTargetId) {
                var scope = roleCfg(gr.role).scope;
                var tOpts = scope === 'product' ? PRODUCTS.map(function (p) { return { value: p + '|' + SCOPE_ALL, label: p }; })
                  : PRODUCTS.reduce(function (acc, p) { return acc.concat(procsFor(p).map(function (pr) { return { value: p + '|' + pr, label: p + ' · ' + pr }; })); }, []);
                return h(Select, { size: 'sm', value: gr.product + '|' + gr.proc, onChange: function (v) { var parts = v.split('|'); draftSetTarget(gr, parts[0], parts[1]); }, options: tOpts });
              }
              return h('span', { className: gr.active ? '' : 'dt-subtlest', style: { cursor: 'pointer' }, onClick: function () { setEditTargetId(gr.id); setNewGrantErr(''); } }, scopeText(gr));
            } },
            { key: 'role', header: 'Role', width: 108, render: function (gr) { return h(Select, { size: 'sm', value: gr.role, onChange: function (v) { draftSetRole(gr, v); }, options: ROLE_OPTS.map(function (r) { return { value: r.role, label: r.role }; }) }); } },
            { key: 'perms', header: 'Permissions', width: 176, render: function (gr) { var fixed = basePerms(gr.role); return h('div', { className: 'chip-group' },
              PERM_DEFS.filter(function (p) { return p.key !== 'security'; }).map(function (p) { return h(Chip, { key: p.key, selected: fixed.indexOf(p.key) >= 0, disabled: true }, p.label); }),
              h(Chip, { key: 'security', selected: draftSecurityOn(gr), onClick: function () { draftToggleSecurity(gr); } }, 'Security')); } },
            { key: 'del', header: '', width: 48, className: 'dt-cell-action', render: function (gr) {
              return h(Tooltip, { label: 'Delete permission', position: 'left' }, h(Button, { variant: 'ghost', size: 'sm', iconOnly: 'delete', 'aria-label': 'Delete permission', onClick: function () {
                if (isDraftGrant(gr.id)) { setSdraft(function (d) { return Object.assign({}, d, { newGrants: d.newGrants.filter(function (x) { return x.id !== gr.id; }) }); }); if (editTargetId === gr.id) setEditTargetId(null); }
                else deleteGrant(gr.id);
              } }));
            } }
          ];
          return h('div', { className: 'pm-sheet-body' },
          h('section', { className: 'pm-sheet-sec pm-sheet-sec--meta' },
            h('span', { className: 'avt', 'aria-hidden': 'true' }, du.user.charAt(0)),
            h('div', { className: 'pm-sheet-meta__id' }, h('div', { className: 'font-label-md' }, du.user + ' Pro' + (DEPT[du.user] ? ' / ' + DEPT[du.user] : ''))),
            h(Toggle, { on: duAllActive, onChange: function () { setUserActive(du.user, !duAllActive); }, label: duAllActive ? 'All active' : 'All inactive' })),
          h('section', { className: 'pm-sheet-sec pm-sheet-sec--tbl ss-section' },
            h('h2', { className: 'ss-section__title' }, 'Held permissions'),
            h('div', { className: 'cyc-tablecard' }, h('div', { className: 'cyc-tablescroll' }, h(DataTable, { className: 'pm-dt', columns: grantCols, rows: grantRows, rowKey: function (gr) { return gr.id; } }))),
            newGrantErr ? h('p', { className: 'rm-form-err font-label-sm' }, newGrantErr) : null,
            h(Button, { variant: 'ghost', size: 'md', iconLeft: 'add', className: 'pm-sheet-addgrant', onClick: function () { openNewGrant(du.user); } }, 'Add')),
          h('section', { className: 'pm-sheet-sec ss-section' },
            h('h2', { className: 'ss-section__title' }, 'Recent changes'),
            hist.length ? h('div', { className: 'hist' }, hist.slice(0, 12).map(function (e) {
              return h('div', { className: 'hist-row', key: e.id },
                h('span', { className: 'hist-dot' + (e.kind ? ' is-' + e.kind : '') }),
                h('div', { className: 'hist-body' },
                  h('p', { className: 'hist-when font-label-sm', title: e.at }, relTime(e.at), ' · ', e.who),
                  h('p', { className: 'hist-head font-body-md' }, histText(e))));
            })) : h('div', { className: 'hist-empty font-body-sm' }, 'No change history.')));
        })() : null),
      toast ? h('div', { className: 'toast toast-bottom-left is-in', role: 'status' }, h('span', { className: 'toast-icon', 'aria-hidden': 'true' }, h('svg', { viewBox: '0 0 16 16' }, h('use', { href: '#i-status-success' }))), h('span', { className: 'toast-msg', dangerouslySetInnerHTML: { __html: toast.html } }), toast.undoFn ? h('button', { className: 'toast-action', type: 'button', onClick: toast.undoFn }, 'Undo') : null) : null,
      blToast ? h('div', { className: 'toast toast-bottom-left is-in is-' + blToast.tone + (blPaused ? ' is-paused' : ''), key: blToast.id, onMouseEnter: pauseBlToast, onMouseLeave: resumeBlToast },
        h('svg', { className: 'toast-icon i16', 'aria-hidden': 'true' }, h('use', { href: '#i-' + (blToast.tone === 'success' ? 'status-success' : blToast.tone === 'danger' ? 'status-error' : blToast.tone === 'warning' ? 'status-warning' : 'status-information') })),
        h('div', { className: 'toast-body' }, h('span', { className: 'toast-msg' }, blToast.msg)),
        h(Button, { variant: 'ghost', size: 'sm', iconOnly: 'cross', 'aria-label': 'Close', onClick: function () { setBlToast(null); } }),
        h('div', { className: 'toast-progress' })) : null,
    );
  }

  function mount(el) {
    var root = ReactDOM.createRoot(el);
    if (ReactDOM.flushSync) ReactDOM.flushSync(function () { root.render(h(App)); });
    else root.render(h(App));
    return root;
  }
  if (window.ELMSPA && window.ELMSPA.register) {
    window.ELMSPA.register('permissions', mount);
  } else {
    mount(document.getElementById('app'));
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="#"]'); if (a) e.preventDefault(); }, false);
  }
})();
