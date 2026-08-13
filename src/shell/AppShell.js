/* ELM 전역 셸 컴포넌트(단일 출처) — 모든 화면이 공유.
   · TopBar     : 다크 전역 상단 바(브랜드 + 중앙 검색 + 우측 유틸·아바타 + 계정 드롭다운).
   · ModuleRail : EDS <GNB>를 모듈 아이템 전용으로 사용(로고·하단은 app-shell.css에서 숨김).
   유틸·모듈 항목은 ELMGnb(gnb-config.js)에서 그대로 읽는다 → GNB 일관성 유지.
   계정 드롭다운(이름/직책/소속 · 설정 · 로그아웃 · 버전)은 TopBar가 내부에서 소유 → 전 화면 동일. */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var GNB = E.GNB, Link = E.Link, Badge = E.Badge, SideSheet = E.SideSheet, Tooltip = E.Tooltip;
  var h = React.createElement;
  var useState = React.useState, useEffect = React.useEffect, useRef = React.useRef;

  // ── 전역 브로드캐스트 데이터(단일 출처) ──
  // 공지(확성기 드롭다운) · 새 기능(changelog 슬라이드오버). 상단바 TopBar가 소유.
  var NOTICES = [
    { t: 'Roadmap module v1.2 update', d: '06.05', unread: true },
    { t: '2027 budget planning schedule notice', d: '06.03', unread: true },
    { t: 'Scheduled system maintenance (6/15)', d: '06.01' },
    { t: 'Permission request process update notice', d: '05.29' }
  ];
  var WHATSNEW = [
    { mod: 'Equipment Roadmap', tone: 'primary', t: 'Added cycle comparison view', d: 'Compare spec changes between two cycles side by side as new, modified, or excluded to see what changed at a glance.', date: '2026.06.05', isNew: true },
    { mod: '권한', tone: 'neutral', t: 'New permission management screen', d: 'Added a dedicated screen to grant and revoke default permissions by product and process in one place.', date: '2026.05.22', isNew: true },
    { mod: 'Reporting', tone: 'neutral', t: 'Completion rate trend chart', d: 'Added a chart to the dashboard showing weekly completion-rate trends per cycle.', date: '2026.05.10' }
  ];
  var NOTICE_UNREAD = NOTICES.filter(function (n) { return n.unread; }).length;

  // 기본 신원(간사 컨텍스트) — 홈은 역할별 신원을 직접 넘긴다.
  var DEFAULT_IDENTITY = { av: '이', name: 'Lee Ganza', role: 'Part Leader', dept: 'Equipment Development Team' };
  var VERSION = 'ELM\u2002v2.1.5264';

  function brandMark() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: '#fff', strokeWidth: 2.1, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
      h('path', { d: 'M12 2L2 7l10 5 10-5-10-5z' }),
      h('path', { d: 'M2 17l10 5 10-5' }),
      h('path', { d: 'M2 12l10 5 10-5' }));
  }

  // ── 계정 드롭다운(아바타 우측 하단 팝오버) ── EDS .menu 표면 + .menu-item
  function AccountMenu(props) {
    var ref = useRef(null);
    useEffect(function () {
      function onDown(e) {
        if (ref.current && ref.current.contains(e.target)) return;
        if (e.target.closest && e.target.closest('.elm-topbar__avatar')) return; // 아바타 클릭은 토글이 처리
        props.onClose();
      }
      function onKey(e) { if (e.key === 'Escape') props.onClose(); }
      document.addEventListener('mousedown', onDown);
      document.addEventListener('keydown', onKey);
      return function () { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
    }, []);
    var id = props.identity || DEFAULT_IDENTITY;
    var ic = function (name) { return h('svg', { className: 'menu-item-icon i16', 'aria-hidden': 'true' }, h('use', { href: '#i-' + name })); };
    var sep = function () { return h('div', { className: 'menu-sep', role: 'separator' }); };
    return h('div', { className: 'menu acct-pop', ref: ref, role: 'menu', 'aria-label': 'My Account', 'data-eds-place': 'bottom-end',
        style: { position: 'fixed', minWidth: '248px', zIndex: 'var(--z-overlay)' } },
      h('div', { style: { padding: 'var(--space-4) var(--space-5) var(--space-3)', overflow: 'hidden' } },
        h('div', { className: 'font-label-md', style: { fontWeight: 500, color: 'var(--text-gray-base)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, id.name),
        h('div', { style: { fontSize: '12px', lineHeight: '18px', color: 'var(--text-gray-subtle)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, id.role + ' / ' + id.dept)),
      sep(),
      h('button', { className: 'menu-item', role: 'menuitem', onClick: props.onClose }, ic('setting'), 'Settings'),
      h('button', { className: 'menu-item', role: 'menuitem', onClick: props.onClose }, ic('log-out'), 'Log Out'),
      sep(),
      h('div', { style: { padding: 'var(--space-2) var(--space-5) var(--space-3)', color: 'var(--text-gray-subtlest)', fontSize: '11px', lineHeight: '16px' } }, VERSION));
  }

  // ── 공지 드롭다운 (확성기) ── EDS .menu 표면 + 토큰 기반 행
  function NoticePop(props) {
    var ref = useRef(null);
    useEffect(function () {
      function onDown(e) {
        if (ref.current && ref.current.contains(e.target)) return;
        if (e.target.closest && e.target.closest('.elm-topbar__notice')) return;
        props.onClose();
      }
      function onKey(e) { if (e.key === 'Escape') props.onClose(); }
      document.addEventListener('mousedown', onDown);
      document.addEventListener('keydown', onKey);
      return function () { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
    }, []);
    return h('div', { className: 'menu bc-pop', ref: ref, role: 'menu', 'aria-label': 'Notices',
        style: { position: 'fixed', top: props.pos.top + 'px', right: props.pos.right + 'px', width: '320px', zIndex: 'var(--z-overlay)' } },
      h('div', { className: 'bc-pop__hd' },
        h('svg', { className: 'i16 bc-pop__ic', 'aria-hidden': 'true' }, h('use', { href: '#i-megaphone' })),
        h('span', { className: 'bc-pop__ttl font-label-md' }, 'Notices'),
        h(Link, { variant: 'standalone', size: 'sm', href: '#', className: 'bc-pop__more', onClick: function (e) { e.preventDefault(); props.onClose(); } }, 'View All')),
      h('div', { className: 'bc-pop__list' },
        NOTICES.map(function (n, i) {
          return h('button', { className: 'bc-row', key: i, role: 'menuitem', onClick: props.onClose },
            h('span', { className: 'bc-row__dot' + (n.unread ? '' : ' is-read') }),
            h('span', { className: 'bc-row__t' + (n.unread ? ' is-unread' : '') }, n.t),
            h('span', { className: 'bc-row__d' }, n.d));
        })));
  }

  // ── 새 기능 changelog 본문 (SideSheet 내부) ──
  function ChangelogBody() {
    return h('div', { className: 'cl-list' },
      WHATSNEW.map(function (w, i) {
        return h('div', { className: 'cl-grp', key: i },
          h('div', { className: 'cl-meta' },
            h(Badge, { tone: w.tone || 'neutral' }, w.mod),
            w.isNew ? h('span', { className: 'cl-new' }, 'NEW') : null,
            h('span', { className: 'cl-date' }, w.date)),
          h('div', { className: 'cl-t font-label-lg' }, w.t),
          h('div', { className: 'cl-d' }, w.d),
          h('a', { className: 'cl-cta', href: '#', onClick: function (e) { e.preventDefault(); } },
            'View details', h('svg', { className: 'i12', 'aria-hidden': 'true' }, h('use', { href: '#i-arrow-right' }))));
      }));
  }

  // ── 전역 상단 바 ──
  // props: avatar, identity, onUtility, activeUtility, onBrand, searchPlaceholder
  function TopBar(props) {
    props = props || {};
    var ac = useState(false), acctOpen = ac[0], setAcctOpen = ac[1];
    var pn = useState(null), panel = pn[0], setPanel = pn[1]; // 'notice' | 'changelog' | null
    var pos = useState({ top: 52, right: 120 }), noticePos = pos[0], setNoticePos = pos[1];
    var noticeRef = useRef(null);
    var utils = (window.ELMGnb ? window.ELMGnb.utilities() : []).filter(function (u) { return u.key !== 'search'; });
    var avatar = props.avatar !== undefined ? props.avatar : (props.identity || DEFAULT_IDENTITY).av;

    function toggleNotice() {
      var r = noticeRef.current && noticeRef.current.getBoundingClientRect();
      if (r) setNoticePos({ top: Math.round(r.bottom + 6), right: Math.max(8, Math.round(window.innerWidth - r.right)) });
      setPanel(function (p) { return p === 'notice' ? null : 'notice'; });
    }
    function toggleChangelog() { setPanel(function (p) { return p === 'changelog' ? null : 'changelog'; }); }

    var clTitle = h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' } },
      h('svg', { className: 'i20', style: { color: 'var(--text-brand)' }, 'aria-hidden': 'true' }, h('use', { href: '#i-star-starred' })),
      'New Features');

    return h('header', { className: 'elm-topbar' },
      h('button', { className: 'elm-topbar__brand', onClick: props.onBrand, 'aria-label': 'ELM Home' },
        h('span', { className: 'elm-topbar__mark' }, brandMark()),
        h('span', { className: 'elm-topbar__name' },
          h('span', { className: 'elm-topbar__lead font-heading-md' }, 'ELM'),
          h('span', { className: 'elm-topbar__sub font-label-sm' }, 'Equipment Life-cycle Management'))),
      h('div', { className: 'elm-topbar__search' },
        h('div', { className: 'elm-topbar__searchbox' },
          h('svg', { 'aria-hidden': 'true' }, h('use', { href: '#i-search' })),
          h('input', { type: 'text', placeholder: props.searchPlaceholder || 'Search products · cycles · equipment · docs', 'aria-label': 'Global search' }))),
      h('div', { className: 'elm-topbar__utils' },
        // 새 기능 — 튼트 필(changelog 트리거)
        h('button', { className: 'elm-topbar__nf' + (panel === 'changelog' ? ' is-on' : ''), onClick: toggleChangelog, 'aria-label': 'New', 'aria-expanded': panel === 'changelog' },
          h('svg', { 'aria-hidden': 'true' }, h('use', { href: '#i-star-starred' })),
          h('span', { className: 'nf__t' }, 'New'),
          WHATSNEW.length ? h('span', { className: 'nf__n' }, WHATSNEW.length) : null),
        // Notices — 확성기 + 카운트 배지
        h(Tooltip, { label: 'Notices', position: 'bottom' },
          h('button', { ref: noticeRef, className: 'elm-topbar__ubtn elm-topbar__notice' + (panel === 'notice' ? ' active' : ''), onClick: toggleNotice, 'aria-label': 'Notices', 'aria-expanded': panel === 'notice' },
            h('svg', { 'aria-hidden': 'true' }, h('use', { href: '#i-megaphone' })),
            NOTICE_UNREAD ? h('span', { className: 'elm-topbar__cnt' }, NOTICE_UNREAD) : null)),
        h('span', { className: 'elm-topbar__util-div', 'aria-hidden': 'true' }),
        // 사용자 알림(종) · 권한 · 지원 — 기존 유틸
        utils.map(function (u) {
          return h(Tooltip, { key: u.key, label: u.label, position: 'bottom' },
            h('button', {
              className: 'elm-topbar__ubtn' + (u.dot ? ' is-dot' : '') + (u.key === props.activeUtility ? ' active' : ''),
              'aria-label': u.label,
              onClick: function () { (props.onUtility || (window.ELMGnb && window.ELMGnb.onUtility) || function () {})(u.key); }
            }, h('svg', { 'aria-hidden': 'true' }, h('use', { href: '#i-' + u.icon }))));
        }),
        h(Tooltip, { label: 'My Account', position: 'bottom' },
          h('button', { className: 'elm-topbar__avatar', onClick: function () { setAcctOpen(function (o) { return !o; }); }, 'aria-label': 'My Account', 'aria-expanded': acctOpen }, avatar))),
      acctOpen ? h(AccountMenu, { identity: props.identity, onClose: function () { setAcctOpen(false); } }) : null,
      panel === 'notice' ? h(NoticePop, { pos: noticePos, onClose: function () { setPanel(null); } }) : null,
      h(SideSheet, { open: panel === 'changelog', onClose: function () { setPanel(null); }, title: clTitle, width: 'var(--sheet-w-std)' }, ChangelogBody())
    );
  }

  // ── 모듈 레일 (아이템 전용) ── props: activeKey, onSelect
  function ModuleRail(props) {
    props = props || {};
    return h(GNB, {
      className: 'is-modulerail',
      activeKey: props.activeKey,
      items: window.ELMGnb ? window.ELMGnb.items() : [],
      onSelect: function (k) {
        if (k === 'project') return;   // 프로젝트 모듈 미제공 — 레일엔 활성 표시만, 클릭 이동 없음
        if (props.onSelect) props.onSelect(k);
      },
      utilities: []
    });
  }

  // ── 공통 사이드 내비(단일 출처) ──
  //  props.module : 'home'(홈) | 'roadmap'(Equipment Roadmap 모듈) — 타이틀·구성이 달라진다.
  //  props.active : { key:'cycles'|'permissions', product:'Product B', proc:'배치' } — 현재 위치 하이라이트.
  //  역할(간사/일반)은 ELMRoutes에서 읽어 내부에서 분기. 접기/펴기·데이터 출처(ELMCycles)도 여기서 소유.
  function railGo(hash) { location.hash = hash; }
  function snavItem(label, hash, isActive) {
    return h('button', {
      className: 'snav-item' + (isActive ? ' active' : ''),
      'aria-current': isActive ? 'page' : undefined,
      onClick: hash ? function () { railGo(hash); } : undefined,
      key: label
    }, h('span', null, label));
  }
  function railSection(label, items) {
    return h('div', { className: 'snav-section', key: label }, h('span', { className: 'snav-label' }, label), items);
  }
  function SideRail(props) {
    props = props || {};
    var module = props.module || 'roadmap';
    var active = props.active || {};
    var role = (window.ELMRoutes ? window.ELMRoutes.currentRole() : (window.ELMDemo && window.ELMDemo.role)) || 'Coordinator';
    var clerk = role === 'Coordinator';
    var C = window.ELMCycles || {};
    var PRODUCTS = C.PRODUCTS || ['Product A', 'Product B', 'Product C'];
    var MEMBER_PROC = C.MEMBER_PROC || [];
    var col = useState(false), collapsed = col[0], setCollapsed = col[1];

    function rmSection() {
      return railSection('Equipment Roadmap', PRODUCTS.map(function (p) {
        return snavItem(p, '#/product-roadmap?p=' + encodeURIComponent(p), active.product === p);
      }));
    }

    var title, body;
    if (module === 'home') {
      title = 'Home';
      var mine = clerk
        ? (C.myProducts ? C.myProducts() : PRODUCTS).map(function (p) { return snavItem(p, '#/product-roadmap?p=' + encodeURIComponent(p), active.product === p); })
        : MEMBER_PROC.map(function (m) { return snavItem(m.name, '#/product-roadmap?p=' + encodeURIComponent(m.product) + '&proc=' + encodeURIComponent(m.name), active.proc === m.name); });
      body = [railSection('My Roadmap', mine)];
    } else {
      title = 'Equipment Roadmap';
      body = clerk
        ? [
            railSection('Management', [
              snavItem('Cycle Management', '#/cycles', active.key === 'cycles'),
              snavItem('Permission Management', '#/permissions', active.key === 'permissions')
            ]),
            rmSection()
          ]
        : [
            railSection('My Roadmap', MEMBER_PROC.map(function (m) {
              return snavItem(m.name, '#/product-roadmap?p=' + encodeURIComponent(m.product) + '&proc=' + encodeURIComponent(m.name), active.proc === m.name);
            })),
            rmSection()
          ];
    }

    function collapse() { setCollapsed(true); document.body.classList.add('snav-off'); }
    function expand() { setCollapsed(false); document.body.classList.remove('snav-off'); }

    return h(React.Fragment, null,
      collapsed ? h(Tooltip, { label: 'Expand side menu', position: 'right', className: 'snav-reopen-anchor', style: { top: '68px', left: '84px', zIndex: 80 } }, h('button', { className: 'snav-reopen', onClick: expand, 'aria-label': 'Expand side menu' },
        h('svg', { className: 'i16', 'aria-hidden': 'true' }, h('use', { href: '#i-sidebar-expand' })))) : null,
      h('aside', { className: 'snav' + (collapsed ? ' is-collapsed' : ''), id: 'snav', 'aria-label': title },
        h('div', { className: 'snav-head' },
          h('span', { className: 'snav-head__title' }, title),
          h(Tooltip, { label: 'Collapse side menu', position: 'left' }, h('button', { className: 'ic-btn snav-toggle', onClick: collapse, 'aria-label': 'Collapse side menu' },
            h('svg', { className: 'i16', 'aria-hidden': 'true' }, h('use', { href: '#i-sidebar-collapse' }))))),
        h('div', { id: 'snavBody', className: 'snav-body' }, body)));
  }

  window.ELMShell = { TopBar: TopBar, ModuleRail: ModuleRail, SideRail: SideRail, IDENTITY: DEFAULT_IDENTITY };
})();
