/* ELM 홈 (React) — EDS 프리미티브로 구성.
   · 라우팅·역할·데모 컨트롤은 기존 인프라(proto/routes.js·demo.js, 프레임워크 무관) 재사용.
   · GNB 레일 = EDS <GNB>. 사이드 내비는 접기 헤더 + #demoSlot 푸터가 필요해 .snav-item 마크업으로 직접 구성(프리미티브는 헤더/푸터 슬롯 없음).
   · 본문 카드·행·캐러셀 스타일은 홈 인라인 <style>(mock-tonal)에 그대로 의존 → 동일 클래스/구조 재현.
   · 역할: 간사=로드맵 운영 대시보드 / 일반=준비 중. (설비팀 외는 데모 역할에 없음) */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var GNB = E.GNB, Badge = E.Badge, Chip = E.Chip, Link = E.Link, Button = E.Button, Icon = E.Icon, Toggle = E.Toggle, Select = E.Select;
  var h = React.createElement;
  var useState = React.useState, useEffect = React.useEffect;

  function R() { return window.ELMRoutes; }
  function href(p) { return R() ? R().href(p) : p; }
  function delayNav(p) { var u = href(p); setTimeout(function () { location.href = u; }, 80); }
  function role() { return R() ? R().currentRole() : 'Coordinator'; }

  var ME = (window.ELMCycles && window.ELMCycles.ME) || 'Lee Ganza';
  var PRODUCTS = (window.ELMCycles && window.ELMCycles.PRODUCTS) || ['Product A', 'Product B', 'Product C'];
  // 간사 본인(ME)이 담당(clerk)해 온 제품만 — 홈 사이드 내비용
  function myProducts() {
    var base = (window.ELMCycles && window.ELMCycles.BASE) || [];
    var seen = {}, out = [];
    PRODUCTS.forEach(function (p) {
      if (base.some(function (c) { return c.product === p && c.clerk === ME; }) && !seen[p]) { seen[p] = 1; out.push(p); }
    });
    return out.length ? out : PRODUCTS;
  }

  var OP_STAGES = ['Created', 'Authoring', 'Closing', 'Review', 'Approval', 'Deployed'];
  // ── 차수 데이터: SSOT(ELMCycles)에서 도출 → 상세 페이지와 동일값 보장(단계·작성률·일정·D-day) ──
  var OP_TODAY = (window.ELMCycles && window.ELMCycles.TODAY) || '2026.06.21'; // SSOT 단일 기준일(상세·리스트와 동일)
  function opParseD(s) { if (!s) return null; var m = String(s).split('.'); return new Date(+m[0], +m[1] - 1, +m[2]); }
  function opMD(s) { var d = opParseD(s); return d ? ('0' + (d.getMonth() + 1)).slice(-2) + '.' + ('0' + d.getDate()).slice(-2) : ''; }
  // 상세의 planDates와 동일 규칙(착수 -7d, 작성마감 = end, 이후 +3/+8/+13/+17d)
  function opPlanDates(start, end) { var a = opParseD(start), b = opParseD(end); if (!a || !b) return []; var D = 86400000; return [new Date(+a - 7 * D), new Date(+b), new Date(+b + 3 * D), new Date(+b + 8 * D), new Date(+b + 13 * D), new Date(+b + 17 * D)]; }
  function opDday(pdate) { var t = opParseD(OP_TODAY); if (!pdate || !t) return null; var diff = Math.round((pdate - t) / 86400000); if (diff > 0) return { txt: 'D-' + diff, health: diff <= 3 ? 'soon' : '' }; if (diff === 0) return { txt: 'D-DAY', health: 'soon' }; return { txt: 'D+' + (-diff), health: 'over' }; }
  function deriveOp(cid) {
    var C = window.ELMCycles, c = C && C.get(cid); if (!c) return null;
    var idx = C.stageIdxOf(c), pd = opPlanDates(c.start, c.end), dd = idx < 5 ? opDday(pd[idx]) : null;
    return { name: c.product, cid: cid, title: c.name, stage: OP_STAGES[idx], rate: c.rate,
             start: c.start, end: opMD(c.end), stageDday: dd ? dd.txt : '', stageHealth: dd ? dd.health : '' };
  }
  // 현재 운영 중(진행·예정) 차수만 — 진행 먼저, 예정 뒤. 배포(완료)는 제외.
  //  렌더마다 재계산 → '기간' 토글로 ELMCycles 렌즈가 바뀌면 즉시 반영(상세·리스트와 동일).
  function buildOps() {
    var C = window.ELMCycles; if (!C) return [];
    var rank = { 'In Progress': 0, 'Planned': 1 };
    return C.BASE.filter(function (c) { return c.stage === 'In Progress' || c.stage === 'Planned'; })
      .sort(function (a, b) { return rank[a.stage] - rank[b.stage]; })
      .map(function (c) { return deriveOp(C.id(c)); }).filter(Boolean);
  }
  // ── 일반(멤버) 데이터 ── 멤버는 제품이 아니라 '맡은 공정' 단위로 참여한다.
  //  · name = 공정(실제 사양 카탈로그의 공정명) · cid = 그 공정이 속한 차수
  var MEMBER_PROC = (window.ELMCycles && window.ELMCycles.MEMBER_PROC) || [
    { name: 'Process A-3', product: 'Product A', cid: 'Product A-8' },
    { name: 'Process A-4', product: 'Product A', cid: 'Product A-8' },
    { name: 'Process A-5', product: 'Product A', cid: 'Product A-8' }
  ];
  // 멤버가 참여하는 프로젝트(프로젝트 모듈은 아직 별도 화면 없음 — 라벨만 노출)
  var MEMBER_PROJ = [
    { name: '신Product 도입 TF' },
    { name: '원가 절감 과제' },
    { name: '라인 증설 검토' }
  ];
  var MY_TASKS = [
    { label: 'Overdue', tone: 'danger', items: [
      { t: 'Reply on Product B Process B-6 spec', meta: 'Equipment Roadmap · Item', icon: 'roadmap', mod: 'rm', due: 'D+2', dueCls: 'is-overdue', cid: 'Product B-6' }
    ] },
    { label: 'Due today', tone: 'warning', items: [
      { t: 'Revise Product C coating spec', meta: 'Equipment Roadmap · Item', icon: 'roadmap', mod: 'rm', due: 'D-DAY', dueCls: 'is-soon', cid: 'Product C-5' },
      { t: 'Reply on new product schedule review', meta: 'Project · Schedule', icon: 'calendar', mod: 'pj', due: 'D-DAY', dueCls: 'is-soon', cid: 'Product B-6' }
    ] },
    { label: 'Upcoming', tone: 'neutral', items: [
      { t: 'Write Product B process weekly report', meta: 'Equipment Roadmap · Weekly report', icon: 'roadmap', mod: 'rm', due: 'D-3', dueCls: '', cid: 'Product B-6' },
      { t: 'Post opinion on cost-reduction initiative', meta: 'Project · Review', icon: 'calendar', mod: 'pj', due: 'D-6', dueCls: '', cid: 'Product C-5' }
    ] }
  ];
  // ── 협업 소식 데이터: 두 성격으로 분리 ──
  //  · FEED_MINE = 나에게 직접 향한 것(멘션·댓글·검토/의견 요청) → 좌측 강조 영역. reason 라벨 + 미리보기.
  //  · FEED_NEWS = 내가 속한 공정/차수의 간접 소식(승인·공유·상태변경) → 우측 스캔 레일.
  //  · NOTICES   = 시스템·관리자 공지 → 우측 레일.
  var FEED_MINE = [
    { who: 'Yoon Seoyeon', reason: 'Comment', tone: 'neutral', obj: 'Product C coating spec sheet', act: ' commented.',
      preview: 'The coating thickness standard looks different from the previous cycle — please confirm if this is intentional.',
      mod: 'rm', modLabel: 'Equipment Roadmap', due: '2m ago', cid: 'Product C-5', unread: true },
    { who: 'Park Seongho', reason: 'Mention', tone: 'neutral', obj: 'H1 planning meeting notes', act: ' mentioned you.',
      preview: 'The printing process item will be organized by the coordinator.',
      mod: 'rm', modLabel: 'Equipment Roadmap', due: '1h ago', cid: 'Product B-6', unread: true },
    { who: 'Jung Mina', reason: 'Review requested', tone: 'primary', obj: 'New product rollout schedule', act: ' requested a review.',
      mod: 'pj', modLabel: 'Project', due: 'Yesterday', cid: 'Product B-6', unread: true },
    { who: 'Han Jiwoo', reason: 'Feedback requested', tone: 'primary', obj: 'Cost reduction initiative proposal', act: ' requested feedback.',
      mod: 'pj', modLabel: 'Project', due: '3d ago', cid: 'Product C-5' }
  ];
  var FEED_NEWS = [
    { who: 'Cho Hyunwoo', obj: 'Product A planning cycle', act: ' approved.', mod: 'rm', modLabel: 'Equipment Roadmap', due: '3d ago', cid: 'Product A-7' },
    { who: 'Yoon Seoyeon', obj: 'Printing process spec revision', act: ' shared.', mod: 'rm', modLabel: 'Equipment Roadmap', due: 'Last week', cid: 'Product B-6' },
    { who: 'Kim Taehyun', obj: 'H2 equipment investment plan', act: '’s status changed.', mod: 'pj', modLabel: 'Project', due: 'Last week', cid: 'Product C-5' }
  ];
  var NOTICES = [
    { title: 'H1 2026 planning schedule notice', date: '06.20', unread: true },
    { title: 'Spec authoring guide v2 revision notice', date: '06.15', unread: true },
    { title: 'Scheduled system maintenance (6/30 02:00–04:00)', date: '06.12' }
  ];

  // ── 모듈 레일 선택 동작(전역 셸 ModuleRail에 연결) ──
  function railSelect(props, k) {
    if (k === 'roadmap') { props.onNav('roadmap'); var u = R() ? R().roadmapLanding() : 'operator-cycles.html'; setTimeout(function () { location.href = u; }, 80); }
    else if (k === 'project') { location.hash = '#/project'; }
  }

  // ── 계정 드롭다운(아바타 우측 팝오버) ── EDS .menu 표면 + .menu-item + .btn(ghost) 세그먼트
  function AccountMenu(props) {
    var ref = React.useRef(null);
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
    var id = props.identity;
    var ic = function (name) { return h('svg', { className: 'menu-item-icon i16', 'aria-hidden': 'true' }, h('use', { href: '#i-' + name })); };
    var sep = function () { return h('div', { className: 'menu-sep', role: 'separator' }); };
    return h('div', { className: 'menu acct-pop', ref: ref, role: 'menu', 'aria-label': 'My Account',
        style: { position: 'fixed', top: '60px', right: '12px', minWidth: '248px', zIndex: 'var(--z-overlay)' } },
      // 헤더: 이름 / 직책 / 소속 (한 줄) — menu 미정의 영역, 좌측 정렬은 menu-item과 동일(space-5)
      h('div', { style: { padding: 'var(--space-4) var(--space-5) var(--space-3)', overflow: 'hidden' } },
        h('div', { className: 'font-label-md', style: { fontWeight: 500, color: 'var(--text-gray-base)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, id.name),
        h('div', { style: { fontSize: '12px', lineHeight: '18px', color: 'var(--text-gray-subtle)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, id.role + ' / ' + id.dept)),
      sep(),
      // 설정 · 로그아웃 — 정의된 .menu-item 그대로 (언어 설정은 '설정' 안으로)
      h('button', { className: 'menu-item', role: 'menuitem', onClick: props.onClose }, ic('setting'), 'Settings'),
      h('button', { className: 'menu-item', role: 'menuitem', onClick: props.onClose }, ic('log-out'), 'Log Out'),
      sep(),
      // 버전(시스템) — menu 미정의 영역
      h('div', { style: { padding: 'var(--space-2) var(--space-5) var(--space-3)', color: 'var(--text-gray-subtlest)', fontSize: '11px', lineHeight: '16px' } }, 'ELM\u2002v2.1.5264'));
  }

  // 사이드 내비는 전역 공통 컴포넌트(Shell.SideRail, module:'home')로 통합됨.


  function CardHead(props) {
    return h('div', { className: 'card-hd' + (props.cls ? ' ' + props.cls : '') },
      props.left || h('h2', { className: 'card-hd__title' }, props.title),
      props.action ? h('div', { className: 'card-hd__tools' }, props.action) : null
    );
  }
  function moreLink(label) {
    return h(Link, { variant: 'standalone', size: 'md', iconRight: 'arrow-right', href: '#', onClick: function (e) { e.preventDefault(); } }, label);
  }

  // ── 로드맵 운영 차수 카드 (상세 스테퍼 축소판) ──
  function OpRow(p) {
    var cur = OP_STAGES.indexOf(p.stage); if (cur < 0) cur = 1;
    var no = p.cid.split('-').pop();
    var badgeTone = p.stageHealth === 'over' ? 'danger' : p.stageHealth === 'soon' ? 'warning' : 'primary';
    var steps = [];
    OP_STAGES.forEach(function (st, i) {
      var cls = 'stepper__item' + (i < cur ? ' is-done' : i === cur ? ' is-current' : '');
      steps.push(h('span', { className: cls, key: 'i' + i },
        h('span', { className: 'stepper__node' }, i < cur ? h('svg', { 'aria-hidden': 'true' }, h('use', { href: '#i-check-mark' })) : null),
        h('span', { className: 'stepper__lb' }, st)));
    });
    return h('a', { className: 'rmc', 'data-mod': 'rm', href: href('operator-cycle-detail.html?c=' + encodeURIComponent(p.cid)), key: p.cid },
      h('div', { className: 'rmc__top' },
        h('span', { className: 'rmc__prod' }, p.name),
        h('span', { className: 'rmc__no' }, no + '차'),
        h('span', { className: 'rmc__name' }, p.title),
        h('div', { className: 'rmc__owner' }, h('span', { className: 'lb' }, 'Completion'), h('b', { className: 'font-metric-sm' }, p.rate + '%'))),
      h('div', { className: 'stepper stepper--sm', role: 'img', 'aria-label': 'Current stage: ' + p.stage + ' · ' + p.stageDday }, steps),
      h('div', { className: 'rmc__foot' },
        h('span', { className: 'rmc__sched' },
          h('svg', { 'aria-hidden': 'true' }, h('use', { href: '#i-calendar' })),
          p.start + ' → ' + p.end),
        h('div', { className: 'rmc__owner rmc__stagestat' }, h('span', { className: 'lb' }, p.stage), h('b', { className: 'font-metric-sm dday' + (p.stageHealth === 'over' ? ' is-over' : p.stageHealth === 'soon' ? ' is-soon' : '') }, p.stageDday))));
  }

  function period() { return (window.ELMDemo && window.ELMDemo.period) || 'off'; }

  // ── 간사 대시보드 ──
  function ClerkHome() {
    var f = useState('all'), mod = f[0], setMod = f[1];
    var offPeriod = (period() === 'off');
    var OPS = buildOps();
    var visMine = FEED_MINE.filter(function (fr) { return mod === 'all' || fr.mod === mod; });
    var visNews = FEED_NEWS.filter(function (fr) { return mod === 'all' || fr.mod === mod; });
    return h('div', { className: 'home-view on', id: 'home-team' },
      h('div', { className: 'wrap w-team w-feed' },
        h('div', { className: 'home-top' },
          h('div', { className: 'pagehead' },
            h('p', { className: 'pagehead__date font-body-md' }, 'Monday, June 8, 2026'),
            h('h1', { className: 'font-heading-lg', id: 'greeting' }, 'Hello, Lee Ganza'),
            h('p', { className: 'pagehead__sub font-body-md', id: 'pageSub' },
              'Equipment Development Team',
              h('span', { className: 'sub-sep', 'aria-hidden': 'true' }),
              h('span', { className: 'sub-role' }, 'Roadmap ', h(Badge, { tone: 'primary' }, 'Coordinator'))
            )
          )
        ),
        h('div', { className: 'gfilter chip-group', id: 'modFilter', role: 'group', 'aria-label': 'Module filter' },
          h(Chip, { className: 'chip-md', selected: mod === 'all', onClick: function () { setMod('all'); } }, 'All'),
          h(Chip, { className: 'chip-md', selected: mod === 'rm', onClick: function () { setMod('rm'); } }, 'Equipment Roadmap')
        ),
        h('div', { id: 'clerkMain' },
          h('section', { className: 'sec reveal', 'aria-labelledby': 'cw' },
            h(CardHead, { title: offPeriod ? 'Roadmap Operations' : 'Roadmap Operations', action: h(Link, { variant: 'standalone', size: 'md', iconRight: 'arrow-right', href: href('operator-cycles.html') }, 'View all cycles') }),
            offPeriod
              ? h('div', { className: 'card-bd' },
                  h('div', { className: 'empty-state is-roomy' },
                    h('div', { className: 'empty-state__ic' }, h(Icon, { name: 'roadmap', size: 20 })),
                    h('h2', null, 'No cycles in progress'),
                    h('p', null, 'It is not currently an authoring period.', h('br'), 'Opening a new cycle lets owners start writing specs.'),
                    h(Button, { variant: 'primary', size: 'md', iconLeft: 'add', onClick: function () { if (window.ELMSPA) { location.hash = '#/create'; } else { delayNav('operator-cycles.html'); } } }, 'Open new cycle')))
              : h('div', { className: 'card-bd rmop-list', id: 'rmopList' }, OPS.map(OpRow))
          ),
          h(MineSection, { feed: visMine })
        ),
        CollabRail({ news: visNews, notices: NOTICES })
      )
    );
  }

  // ── 일반(멤버) 작업 행 ──
  function TaskRow(it) {
    return h('button', { className: 'task', 'data-mod': 'rm', key: it.t, onClick: function () { delayNav('item-write.html?c=' + encodeURIComponent(it.cid) + '&item=' + encodeURIComponent(it.t)); } },
      h('span', { className: 'task__ic' }, h(Icon, { name: it.icon || 'roadmap', size: 16 })),
      h('span', { className: 'task__body' },
        h('span', { className: 'task__title' }, it.t),
        h('span', { className: 'task__meta' }, it.meta)),
      h('span', { className: 'task__due' + (it.dueCls ? ' ' + it.dueCls : '') }, it.due)
    );
  }
  function TaskGroup(g) {
    return h('div', { className: 'task-group', 'data-mod': 'rm', key: g.label },
      h('div', { className: 'task-group__hd' },
        h(Badge, { variant: 'ghost', tone: g.tone }, g.label),
        h('span', { className: 'task-group__c font-label-md is-emphasis' }, g.items.length)),
      g.items.map(TaskRow)
    );
  }
  // ── 협업 소식 행 (우측·간접) ─ 아바타 없이 제목 1줄 + 메타(모듈·시간) 하단
  function FeedRow(fr, i) {
    return h('button', { className: 'lrow feed-row' + (fr.unread ? ' is-unread' : ''), 'data-mod': fr.mod, key: i, onClick: function () { delayNav('operator-cycle-detail.html?c=' + encodeURIComponent(fr.cid)); } },
      fr.unread ? h('span', { className: 'feed__dot', 'aria-hidden': 'true' }) : null,
      h('span', { className: 'feed__main' },
        h('span', { className: 'feed__text' },
          h('b', null, fr.who), '님이 ', h('b', null, '\u300c' + fr.obj + '\u300d'), fr.act),
        h('span', { className: 'feed__meta' },
          h('span', { className: 'feed__mod' }, fr.modLabel),
          h('span', { className: 'feed__sep', 'aria-hidden': 'true' }, '\u00b7'),
          h('span', { className: 'feed__due' }, fr.due)))
    );
  }

  // ── 나에게 온 협업 행 (좌측·강조) ─ 아바타 + reason 라벨 + 미리보기
  function MineRow(fr, i) {
    return h('button', { className: 'lrow mine-row' + (fr.unread ? ' is-unread' : ''), 'data-mod': fr.mod, key: i,
        onClick: function () {} },
      h('span', { className: 'mine__dot' + (fr.unread ? '' : ' is-hidden'), 'aria-hidden': 'true' }),
      h('span', { className: 'avt' }, fr.who.slice(0, 1)),
      h('span', { className: 'mine__main' },
        h('span', { className: 'mine__head' },
          h('span', { className: 'mine__text' },
            h('b', null, fr.who), '님이 ', h('b', null, '\u300c' + fr.obj + '\u300d'), fr.act),
          h(Badge, { tone: fr.tone }, fr.reason)),
        fr.preview ? h('span', { className: 'mine__preview' }, fr.preview) : null,
        h('span', { className: 'feed__meta' },
          h('span', { className: 'feed__mod' }, fr.modLabel),
          h('span', { className: 'feed__sep', 'aria-hidden': 'true' }, '\u00b7'),
          h('span', { className: 'feed__due' }, fr.due)))
    );
  }

  // ── 공지사항 행 (우측) ─ 시스템·관리자 알림
  function NoticeRow(n, i) {
    return h('button', { className: 'lrow notice-row', key: i, onClick: function () {} },
      h('span', { className: 'notice-title' + (n.unread ? ' is-unread' : '') }, n.title),
      h('span', { className: 'notice-date' }, n.date),
      h('span', { className: 'notice-chev', 'aria-hidden': 'true' }, h('svg', { className: 'i16' }, h('use', { href: '#i-chevron-right' })))
    );
  }

  // ── 좌측 '나에게 온 협업' 섹션 (간사·멤버 공용) ──
  function MineSection(props) {
    var feed = props.feed || [];
    return h('section', { className: 'sec reveal', 'aria-labelledby': 'mine' },
      h(CardHead, { title: 'For You', action: h(Link, { variant: 'standalone', size: 'md', iconRight: 'arrow-right', href: '#', onClick: function (e) { e.preventDefault(); } }, 'View all') }),
      h('div', { className: 'card-bd', id: 'mineList' },
        feed.length ? feed.map(MineRow) : h('div', { className: 'home-empty' }, 'No new updates for you.'))
    );
  }

  // ── 공통 우측 레일: 협업 소식 + 하단 배너 2개(VOC · 소개) — 모든 역할 공용 ──
  var RAIL_BANNERS = [
    { icon: 'comment', title: 'Have feedback?', desc: 'Send us suggestions or bugs. Logged as a VOC ticket.', tone: 'brand', href: '#' },
    { icon: 'information-circle', title: 'New to ELM?', desc: 'Check the intro page for key features and terms.', tone: 'purple', href: '#' }
  ];
  function RailBanner(b, i) {
    return h('a', { className: 'rail-banner', href: b.href, key: i, onClick: function (e) { e.preventDefault(); } },
      h('span', { className: 'rail-banner__ic' }, h(Icon, { name: b.icon, size: 16 })),
      h('span', { className: 'rail-banner__body' },
        h('span', { className: 'rail-banner__t' }, b.title),
        h('span', { className: 'rail-banner__d' }, b.desc)),
      h('span', { className: 'rail-banner__arr', 'aria-hidden': 'true' }, h('svg', { className: 'i16' }, h('use', { href: '#i-chevron-right' })))
    );
  }
  function CollabRail(props) {
    var news = props.news || [];
    var notices = props.notices || [];
    return h('aside', { className: 'home-rail', 'aria-label': 'Updates · Notices' },
      h('section', { className: 'sec reveal', 'aria-labelledby': 'wa' },
        h(CardHead, { title: 'Updates', action: h(Link, { variant: 'standalone', size: 'md', iconRight: 'arrow-right', href: '#', onClick: function (e) { e.preventDefault(); } }, 'View all') }),
        h('div', { className: 'card-bd', id: 'actList' },
          news.length ? news.map(FeedRow) : h('div', { className: 'home-empty' }, 'No new updates.'))
      ),
      h('section', { className: 'sec reveal', 'aria-labelledby': 'notice' },
        h(CardHead, { title: 'Notices', action: h(Link, { variant: 'standalone', size: 'md', iconRight: 'arrow-right', href: '#', onClick: function (e) { e.preventDefault(); } }, 'View all') }),
        h('div', { className: 'card-bd notice-list', id: 'noticeList' }, notices.map(NoticeRow))
      ),
      h('div', { className: 'rail-banners' }, RAIL_BANNERS.map(RailBanner))
    );
  }

  // ── 일반(멤버) 홈 — 내 작업 + 협업 소식 ──
  function MemberHome() {
    var f = useState('all'), mod = f[0], setMod = f[1];
    var rl = role(); var rlLabel = (rl === 'Member (Write)') ? 'Member' : rl;
    // 'Member'은 로드맵 작성 권한이 없다 → 로드맵(rm) 작성 작업만 안 보인다. 프로젝트(pj) 참여는 별개로 유지.
    var canWrite = (rl === 'Author' || rl === 'Member (Write)');
    var myTasks = MY_TASKS.map(function (g) {
      return { label: g.label, tone: g.tone, items: g.items.filter(function (it) { return canWrite || it.mod !== 'rm'; }) };
    }).filter(function (g) { return g.items.length; });
    var totalTasks = myTasks.reduce(function (s, g) { return s + g.items.length; }, 0);
    // 모듈 필터 — 작업·소식을 mod(rm/pj)로 걸러낸다. 그룹은 항목이 남을 때만 표시.
    var visTasks = myTasks.map(function (g) {
      return { label: g.label, tone: g.tone, items: g.items.filter(function (it) { return mod === 'all' || it.mod === mod; }) };
    }).filter(function (g) { return g.items.length; });
    var visMine = FEED_MINE.filter(function (fr) { return mod === 'all' || fr.mod === mod; });
    var visNews = FEED_NEWS.filter(function (fr) { return mod === 'all' || fr.mod === mod; });
    return h('div', { className: 'home-view on', id: 'home-team' },
      h('div', { className: 'wrap w-team w-feed' },
        h('div', { className: 'home-top' },
          h('div', { className: 'pagehead' },
            h('p', { className: 'pagehead__date font-body-md' }, 'Monday, June 8, 2026'),
            h('h1', { className: 'font-heading-lg', id: 'greeting' }, 'Hello, Kim Seolbi'),
            h('p', { className: 'pagehead__sub font-body-md', id: 'pageSub' },
              'Equipment Development Team',
              h('span', { className: 'sub-sep', 'aria-hidden': 'true' }),
              h('span', { className: 'sub-role' }, 'Roadmap ', h(Badge, { tone: 'neutral' }, rlLabel))
            )
          )
        ),
        h('div', { className: 'gfilter chip-group', id: 'modFilter', role: 'group', 'aria-label': 'Module filter' },
          h(Chip, { className: 'chip-md', selected: mod === 'all', onClick: function () { setMod('all'); } }, 'All'),
          h(Chip, { className: 'chip-md', selected: mod === 'rm', onClick: function () { setMod('rm'); } }, 'Equipment Roadmap'),
          h(Chip, { className: 'chip-md', selected: mod === 'pj', onClick: function () { setMod('pj'); } }, 'Project')
        ),
        h('div', { id: 'memberMain' },
          h('section', { className: 'sec reveal', 'aria-labelledby': 'wt' },
            h(CardHead, { title: 'My Tasks', action: h(Link, { variant: 'standalone', size: 'md', iconRight: 'arrow-right', href: href('permissions.html') }, 'View all') }),
            h('div', { className: 'card-bd task-list', id: 'taskList' },
              visTasks.length ? visTasks.map(TaskGroup) : h('div', { className: 'home-empty' }, 'No tasks currently assigned.'))
          ),
          h(MineSection, { feed: visMine })
        ),
        CollabRail({ news: visNews, notices: NOTICES })
      )
    );
  }

  function App() {
    var nv = useState(null), navKey = nv[0], setNavKey = nv[1];
    var r = useState(role()), curRole = r[0], setRole = r[1];
    var t = useState(0), setTick = t[1];
    var ac = useState(false), acctOpen = ac[0], setAcctOpen = ac[1];
    useEffect(function () {
      function onChange() { setRole(role()); setTick(function (n) { return n + 1; }); }
      window.addEventListener('elmdemochange', onChange);
      return function () { window.removeEventListener('elmdemochange', onChange); };
    }, []);

    var clerk = (curRole === 'Coordinator');
    var avatar = clerk ? '이' : '홍';
    var identity = clerk
      ? { av: '이', name: 'Lee Ganza Pro', role: 'Part Leader', dept: 'Equipment Development Team' }
      : { av: '홍', name: 'Hong Gildong Pro', role: 'Part Leader', dept: 'Equipment Development Team' };

    var Shell = window.ELMShell || {};
    return h('div', { className: 'app has-topbar' },
      h(Shell.TopBar, { avatar: avatar, identity: identity, onBrand: function () { location.hash = '#/home'; } }),
      h(Shell.ModuleRail, { activeKey: navKey || 'home', onSelect: function (k) { railSelect({ onNav: setNavKey }, k); } }),
      h(Shell.SideRail, { module: 'home' }),
      h('div', { className: 'main' },
        h('main', { className: 'scroll' }, clerk ? h(ClerkHome) : h(MemberHome))
      )
    );
  }

  function mount(el) {
    var root = ReactDOM.createRoot(el);
    if (ReactDOM.flushSync) ReactDOM.flushSync(function () { root.render(h(App)); });
    else root.render(h(App));
    return root;
  }
  if (window.ELMSPA && window.ELMSPA.register) {
    window.ELMSPA.register('home', mount);
  } else {
    mount(document.getElementById('app'));
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="#"]'); if (a) e.preventDefault(); }, false);
  }
})();
