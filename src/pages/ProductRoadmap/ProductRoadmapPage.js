/* Equipment 로드맵 (product-roadmap) — SPA 화면.
   · 셸: TopBar + 모듈 레일(활성:roadmap) + 사이드 내비(Equipment 로드맵 모듈, 기존 cycles-app과 동일 구조).
   · 본문: 세그먼트(타임라인/테이블) → 유틸리티 바 → 간트 타임라인 / 데이터테이블.
   · 사이드시트(상세·편집)는 roadmap-sheets.js. 아이템 인터랙션은 추후 — 지금은 화면 데모 컨트롤로 노출.
   · 신규 컴포넌트 스타일: roadmap.scoped.css / 공용 세그먼트: app-shell.css(.seg). */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var Button = E.Button, Badge = E.Badge, Select = E.Select, Toggle = E.Toggle,
      DataTable = E.DataTable, Pagination = E.Pagination, Breadcrumb = E.Breadcrumb, Menu = E.Menu,
      Input = E.Input, Chip = E.Chip, Modal = E.Modal, Tooltip = E.Tooltip;
  var RM = window.ELMRoadmap || {};
  var h = React.createElement;
  var useState = React.useState, useEffect = React.useEffect, useRef = React.useRef;

  function go(hash) { location.hash = hash; }
  // 쓰기 권한 판정 — 작성 역할(작성자 = 일반·쓰기/담당/리더 통합)만 편집(액션바·편집 버튼) 노출.
  // 역할 시스템이 없는 standalone(Equipment 로드맵.html)에서는 기존 편집 기본을 유지(true).
  var WRITE_ROLES = ['Author', 'Member (Write)', 'Owner', 'Lead'];
  function canWrite() {
    try {
      var r = (window.ELMRoutes && window.ELMRoutes.currentRole) ? window.ELMRoutes.currentRole() : null;
      if (!r) return true;
      return WRITE_ROLES.indexOf(r) >= 0;
    } catch (e) { return true; }
  }
  // 현재 역할 — 사이드 내비 구성(간사 = 관리 / 그 외 = 내 로드맵)에 사용.
  function curRole() {
    try {
      if (window.ELMRoutes && window.ELMRoutes.currentRole) return window.ELMRoutes.currentRole();
      if (window.ELMDemo && window.ELMDemo.role) return window.ELMDemo.role;
    } catch (e) {}
    return null;
  }
  function isClerk() { return curRole() === 'Coordinator'; }
  function ic(name, sz) { return h('svg', { className: 'i' + (sz || 16), 'aria-hidden': 'true' }, h('use', { href: '#i-' + name })); }
  function pct(n) { return n / RM.QN * 100; }

  // 기준정보(Equipment 마스터) — Equipment 추가 시 좌측열에 들어갈 Equipment 목록. 샘플 데이터의 'Equipment. 1~3'과 동일 표기.
  var EQUIP_TYPES = ['Equipment. 1', 'Equipment. 2', 'Equipment. 3', 'Equipment. 4', 'Equipment. 5', 'Equipment. 6'];
  function newGid() { return 'g' + Date.now() + Math.floor(Math.random() * 1000); }
  function firstGroup() { if (!RM.GROUPS.length) RM.GROUPS.push({ id: 'g1', metrics: [], equips: [] }); return RM.GROUPS[0]; }
  // 추가 진입점(툴바 드롭다운 · 인라인 + 버튼) — TimelineView가 모달 상태 setter를 연결.
  var _openAdd = null;
  function openAdd(kind, ctx) { if (_openAdd) _openAdd(kind, ctx || null); }
  // 드래그(이동·리사이즈·연결·순서변경) 종료 후, 포인터가 시작 요소를 벗어나 있으면 브라우저가 부모(트랙)로
  // 합성 click을 올려보내 '추가' 핸들러를 오발화시킨다 — 그 다음 click 1건만 전역에서 무력화한다.
  var _rmSuppressClick = false;
  function armClickSuppress() { _rmSuppressClick = true; }
  if (typeof window !== 'undefined' && !window.__rmClickGuardInstalled) {
    window.__rmClickGuardInstalled = true;
    window.addEventListener('click', function (e) { if (_rmSuppressClick) { _rmSuppressClick = false; e.stopPropagation(); } }, true);
  }
  // ── 타겟·MTS 우측 영역: 빈 화면과 동일한 월 단위(0–59) 클릭-생성 / 이동 / ⊕ 고스트 어포던스 ──
  var MN = RM.YEARS.length * 12;
  function pctM(m) { return (m + 0.5) / MN * 100; }   // 월 셀의 '중앙'에 앵커(경계가 아니라) → 1월·12월이 양 끝에서 대칭
  function idxToYM(idx) { return { y: String(RM.YEARS[Math.floor(idx / 12)]), m: String(idx % 12 + 1) }; }
  function mLabel(idx) { var y = RM.YEARS[Math.floor(idx / 12)], mm = idx % 12 + 1; return y + '.' + (mm < 10 ? '0' + mm : mm); }
  function ymToIdx(y, m) { return RM.YEARS.indexOf(parseInt(y, 10)) * 12 + (parseInt(m, 10) - 1); }
  function trackMonth(e) { var r = e.currentTarget.getBoundingClientRect(); var m = Math.floor((e.clientX - r.left) / r.width * MN); return Math.max(0, Math.min(MN - 1, m)); }
  function showTip(track, leftPct, topPx, text) { var t = track.querySelector('.rm-tip'); if (!t) { t = document.createElement('div'); t.className = 'rm-tip'; track.appendChild(t); } t.textContent = text; t.style.left = leftPct + '%'; t.style.top = topPx + 'px'; }
  function hideTip(track) { var t = track.querySelector('.rm-tip'); if (t) t.remove(); }
  function ghostEl(track) { var g = track.querySelector('.rme-ghost'); if (!g) { g = document.createElement('span'); g.className = 'rme-ghost'; g.innerHTML = '<svg class="i12" aria-hidden="true"><use href="#i-add"/></svg>'; track.appendChild(g); } return g; }
  function onTrackMove(e) { var track = e.currentTarget; if (e.target.closest && e.target.closest('.rm-pbar, .rme-mtspt')) { var g0 = track.querySelector('.rme-ghost'); if (g0) g0.style.display = 'none'; return; } var g = ghostEl(track); g.style.left = pctM(trackMonth(e)) + '%'; g.style.display = 'inline-flex'; }
  function onTrackLeave(e) { var g = e.currentTarget.querySelector('.rme-ghost'); if (g) g.style.display = 'none'; }
  // 타겟 막대 제스처 — 본문 드래그=이동 · 우측 가장자리=기간 · 무드래그 클릭=수정 (빈 화면 규칙과 동일).
  function targetBarDown(e, b) {
    if (e.button !== 0) return;
    var barEl = e.currentTarget;
    var mode = e.target.closest('.rme-rz-r') ? 'r' : 'move';
    var track = barEl.closest('.rm-pbar-track');
    var monthW = track.getBoundingClientRect().width / MN;
    var startX = e.clientX, oS = b.start, oSp = b.span, ns = oS, nsp = oSp, moved = false;
    e.preventDefault();
    function mv(ev) {
      if (!moved && Math.abs(ev.clientX - startX) < 4) return;
      moved = true; barEl.classList.add('is-dragging');
      var d = Math.round((ev.clientX - startX) / monthW);
      if (mode === 'move') { ns = Math.max(0, Math.min(MN - oSp, oS + d)); nsp = oSp; }
      else { ns = oS; nsp = Math.max(1, Math.min(MN - oS, oSp + d)); }
      barEl.style.left = pctM(ns) + '%'; barEl.style.width = pctM(nsp) + '%';
      var edgePct = mode === 'r' ? pctM(ns + nsp) : pctM(ns);
      var lbl = mode === 'move' ? mLabel(ns) + ' ~ ' + mLabel(ns + nsp - 1) : mLabel(ns + nsp - 1);
      showTip(track, edgePct, barEl.offsetTop + barEl.offsetHeight / 2, lbl);
    }
    function up() {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      hideTip(track); barEl.classList.remove('is-dragging');
      if (moved) { armClickSuppress(); var bar = RM.PRODUCT_BARS.filter(function (x) { return x.id === b.id; })[0]; if (bar) { bar.start = ns; bar.span = nsp; } bumpVersion(); }
      else { openAdd('target', { edit: b }); }
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }

  // 사이드시트 오픈 (데모 컨트롤이 호출)
  var _openSheet = null;

  // 변경유형 / 상태 → EDS Badge (의미색 매핑 — 간트 태그/상태 텍스트와 일관)
  function changeBadge(type) {
    if (!type) return null;
    // 신규=초록(추가) · 수정=주황(변경) · 삭제=빨강(제거)
    var map = { 'new': ['success', '신규'], 'modify': ['warning', '수정'], 'delete': ['danger', '삭제'] };
    var m = map[type]; if (!m) return null;
    return h(Badge, { tone: m[0] }, m[1]);
  }
  function statusBadge(status) {
    if (!status) return null;
    // 작성 중=중립(미완·저강도) · 등록=브랜드(등록된 활성 레코드) — 텍스트 색상 + 아이콘, 뱃지 없음.
    var map = { 'draft': ['var(--text-gray-subtle)', '작성 중', 'edit'], 'reg': ['var(--text-brand)', '등록', 'check-circle'] };
    var m = map[status]; if (!m) return null;
    return h('span', { style: { color: m[0], display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }, className: 'font-label-md is-emphasis' }, ic(m[2], 12), m[1]);
  }

  // ── 사이드 내비: 전역 공통 Shell.SideRail(module:'roadmap')로 통합됨 ──
  var PRODUCTS = (window.ELMCycles && window.ELMCycles.PRODUCTS) || ['Product A', 'Product B', 'Product C'];

  // ━━━ 타임라인(간트) ━━━
  // 행 피치 — 카드 높이(50) + 행 간 여백. 컴팩트화로 57→50 카드에 맞춰 72→64.
  var PITCH = 64;

  // 뷰 전환 세그먼트(컴팩트) — 유틸리티 바 맨 앞에 인라인
  function TabSeg(tab, setTab) {
    return h('div', { className: 'seg', role: 'tablist' },
      h('button', { className: 'seg-item' + (tab === 'timeline' ? ' is-selected' : ''), role: 'tab', onClick: function () { setTab('timeline'); } }, ic('roadmap'), 'Timeline'),
      h('button', { className: 'seg-item' + (tab === 'table' ? ' is-selected' : ''), role: 'tab', onClick: function () { setTab('table'); } }, ic('board'), 'Table'));
  }

  function cardH() { return 57; }

  function YearHeader() {
    var packed = packBars(RM.PRODUCT_BARS);
    var rows = packed.rows.length ? packed.rows : [[]];
    var editMode = _mode === 'edit';
    function trackClick(e) { if (!editMode) return; if (e.target.closest && e.target.closest('.rm-pbar')) return; openAdd('target', { preset: trackMonth(e) }); }
    return h('div', { className: 'rm-head' },
      h('div', { className: 'rm-head__lab' },
        h('span', { className: 'rm-head__nm' }, 'Product A'),
        h('span', { className: 'rm-head__sub' }, 'Target product')),
      RM.YEARS.map(function (y, yi) {
        return h('div', { className: 'rm-year' + (yi === 0 ? ' rm-year--first' : ''), key: y, style: { gridColumn: (2 + yi * 4) + ' / span 4', gridRow: 1 } },
          h('div', { className: 'rm-year__y' }, y),
          h('div', { className: 'rm-year__qs' },
            ['1Q', '2Q', '3Q', '4Q'].map(function (q) { return h('span', { className: 'rm-year__q', key: q }, q); })));
      }),
      rows.map(function (lane, li) {
        return h('div', { className: 'rm-pbar-row' + (li === 0 ? ' rme-row-first' : '') + (li === rows.length - 1 ? ' rme-row-last' : ''), key: li, style: { gridRow: 2 + li } },
          h('div', { className: 'rm-pbar-track rme-track' + (lane.length === 0 ? ' rme-track--empty' : ''),
            onClick: trackClick,
            onMouseMove: editMode ? onTrackMove : undefined,
            onMouseLeave: editMode ? onTrackLeave : undefined },
            lane.map(function (b) {
              return h('div', { className: 'rm-pbar', key: b.id, title: editMode ? 'Click = edit · Drag = move · Edge = duration' : undefined,
                style: { left: pctM(b.start) + '%', width: pctM(b.span) + '%' },
                onPointerDown: editMode ? function (e) { targetBarDown(e, b); } : undefined },
                editMode ? h('span', { className: 'rme-rz rme-rz-r', 'aria-hidden': 'true' }) : null,
                h('span', { className: 'rm-pbar__nm' }, b.name),
                editMode ? h('span', { className: 'rme-pbar-edit', 'aria-hidden': 'true' }, ic('edit', 12)) : null,
                b.desc ? h('span', { className: 'rm-pbar__d' }, '(' + b.desc + ')') : null);
            })));
      }));
  }
  // Product 막대 레인 패킹(겹치면 다음 줄)
  function packBars(bars) {
    var lanes = [];
    bars.slice().sort(function (a, b) { return a.start - b.start; }).forEach(function (b) {
      var placed = false;
      for (var i = 0; i < lanes.length; i++) {
        var last = lanes[i][lanes[i].length - 1];
        if (b.start >= last.start + last.span) { lanes[i].push(b); placed = true; break; }
      }
      if (!placed) lanes.push([b]);
    });
    return { rows: lanes, lanes: lanes.length };
  }

  // MTS 지표 행 — 빈 화면과 동일: 좌측 라벨(그립+명칭+단위, 클릭=수정) + 우측 연속 트랙(목표값 포인트, 빈공간 클릭=생성 · ⊕ 고스트)
  function MtsMetric(m, key, gid, isLast) {
    var editMode = _mode === 'edit';
    return h('div', { className: 'rm-row rm-row--mts rme-mts-row', key: key, 'data-group': gid, 'data-midx': key },
      h('div', { className: 'rm-lab rme-mts-lab', onClick: editMode ? function () { openAdd('metric', { gid: gid, midx: key, edit: true }); } : undefined, title: editMode ? 'Edit metric name/unit' : undefined },
        h('span', { className: 'rm-grip rm-mts-grip', title: 'Drag: reorder · move to another group · drop below to split into a new group', onClick: function (e) { e.stopPropagation(); } }, ic('drag-handle-vertical', 14)),
        h('span', { className: 'rm-lab__t' }, m.label),
        m.unit ? h('span', { className: 'rm-lab__u' }, m.unit) : null,
        editMode ? h('span', { className: 'rme-mts-edit', 'aria-hidden': 'true' }, ic('edit', 12)) : null,
        editMode
          ? h('span', { className: 'rme-mts-lab__r' },
              h(Tooltip, { label: 'Add MTS metric', position: 'right' }, h(Button, { variant: 'ghost', size: 'sm', iconOnly: 'add', 'aria-label': 'Add MTS metric', onClick: function (e) { e.stopPropagation(); openAdd('metric', { gid: gid, idx: key + 1 }); } })))
          : null),
      h('div', { className: 'rm-mts-track rme-mtrack', style: { gridColumn: '2 / -1', gridRow: 1 },
        onClick: editMode ? function (e) { if (e.target.closest && e.target.closest('.rme-mtspt')) return; openAdd('mtsPoint', { gid: gid, midx: key, preset: trackMonth(e) }); } : undefined,
        onMouseMove: editMode ? onTrackMove : undefined, onMouseLeave: editMode ? onTrackLeave : undefined },
        (m.points || []).map(function (p) {
          var pm = pctM(p.m);   // 우단 라벨 짤림 방지는 렌더 후 실측(adjustMtsEdges)으로 필요할 때만 뒤집음
          return h('div', { className: 'rme-mtspt', key: p.id, 'data-mkey': gid + '/' + p.id, 'data-pm': pm, style: { left: pm + '%' },
            title: mLabel(p.m) + ' · Click = edit', onClick: editMode ? function (e) { e.stopPropagation(); openAdd('mtsPoint', { gid: gid, midx: key, edit: p }); } : undefined },
            h('span', { className: 'rme-mtspt__node' }), h('span', { className: 'rme-mtspt__v' }, p.value));
        })));
  }

  // Equipment 레인 = 드래그 카드(그립). 안에 트랙 + 아이템 + SVG 연결선(흐름 화살표, JS로 그림).
  // 행 패킹: 같은 레인(시간축)에서 겹치는 아이템은 아래 행으로 밀어 겹침을 제거(선언 lane 이상의 행에만 배치).
  function itemIsTech(it) { return it.kind ? it.kind === 'tech' : !!it.parent; }
  function packRows(items) {
    var rows = [], rowOf = {};
    function place(it, minRow) {
      var s = it.start, e = it.start + it.span;
      for (var r = minRow; ; r++) {
        rows[r] = rows[r] || [];
        var ok = rows[r].every(function (o) { return s >= o.e || e <= o.s; });
        if (ok) { rows[r].push({ s: s, e: e }); return r; }
      }
    }
    // 존 분리: 설비(레일)는 위에서 패킹, 요소기술은 설비가 실제 쓴 행수 아래로 통째로 하강(겹쳐서 설비가 내려가면 요소기술도 같이 하강)
    var equip = items.filter(function (it) { return !itemIsTech(it); }).sort(function (a, b) { return (a.lane - b.lane) || (a.start - b.start); });
    var tech = items.filter(function (it) { return itemIsTech(it); }).sort(function (a, b) { return (a.lane - b.lane) || (a.start - b.start); });
    var equipMax = -1;
    // 설비는 저장된 lane을 고정행으로 쓰지 않고 겹침 기준으로 위에서부터 패킹 → 겹침이 사라지면 자동으로 올라옴(lane은 정렬 힌트)
    equip.forEach(function (it) { var r = place(it, 0); rowOf[it.key] = r; if (r > equipMax) equipMax = r; });
    var equipRows = equipMax + 1;
    var techBase = tech.length ? Math.min.apply(null, tech.map(function (it) { return it.lane || 0; })) : 0;
    tech.forEach(function (it) { rowOf[it.key] = place(it, equipRows + ((it.lane || 0) - techBase)); });
    return { rowOf: rowOf, maxRow: rows.length - 1, equipRows: equipRows };
  }
  function EquipLane(eq, key, gid, idx) {
    eq.items.forEach(function (it) { if (!it.kind) it.kind = it.parent ? 'tech' : 'equip'; });   // 분류(설비/요소기술) 1회 고정 — 이후 연결 편집에 불변
    var pk = packRows(eq.items), rowOf = pk.rowOf, maxRow = pk.maxRow;
    // N+ 번호 자동 배정 — 설비(비·자식) 아이템을 시작 순으로 정렬해 N+0, N+1…
    var nNum = {}; eq.items.filter(function (it) { return !itemIsTech(it); }).slice().sort(function (a, b) { return a.start - b.start; }).forEach(function (it, i) { nNum[it.key] = 'N+' + i; });
    var TYPE = { 'new': ['rm-tag--new', '신규'], 'modify': ['rm-tag--modify', '수정'], 'delete': ['rm-tag--delete', '삭제'] };
    var STAT = { 'draft': ['is-draft', '작성 중', 'edit'], 'reg': ['is-reg', '등록', 'check-circle'] };
    var items = eq.items.map(function (it) {
      var cls = ['rm-item'];
      if (it.look === 'confirmed') cls.push('is-confirmed');
      if (it.look === 'deleted') cls.push('is-deleted');
      if (it.type === 'new') cls.push('is-t-new');
      else if (it.type === 'modify') cls.push('is-t-modify');
      else if (it.type === 'delete') cls.push('is-t-delete');
      if (itemIsTech(it)) cls.push('is-sub');
      if (it.key === _selKey) cls.push('is-selected');
      var tg = it.type && TYPE[it.type];
      var stt = it.status && STAT[it.status];
      var selKind = it.kind || (it.parent ? 'tech' : 'equip');
      return h('div', {
        className: cls.join(' '), key: it.key,
        'data-key': it.key, 'data-parent': it.parent || '', 'data-kind': it.kind, 'data-eq': eq.id,
        'data-start': it.start, 'data-span': it.span,
        style: { left: 'calc(' + pct(it.start) + '% + 3px)', width: 'calc(' + pct(it.span) + '% - 6px)', top: (rowOf[it.key] * PITCH) + 'px' }
      },
        null,   /* 변경유형 태그 제거 — 좌측 엣지+틴트로 대체(2026-07). 색↔의미는 범례가 키. */
        h('span', { className: 'rm-item__grip' }, ic('drag-handle-vertical', 16)),
        h('span', { className: 'rm-item__resize', title: 'Drag to adjust duration' }),
        h('span', { className: 'rm-item__dot', title: 'Drag to connect (right port)' }),
        h('div', { className: 'rm-item__card' },
          h('div', { className: 'rm-item__head' },
            h('div', { className: 'rm-item__t', title: itemIsTech(it) ? it.title : ((nNum[it.key] || it.title) + (it.title && !/^N\+\d+$/.test(it.title) ? (' · ' + it.title) : '')) },
              itemIsTech(it) ? it.title : ((nNum[it.key] || it.title) + (it.title && !/^N\+\d+$/.test(it.title) ? (' · ' + it.title) : ''))),
            stt ? h('span', { className: 'rm-item__st ' + stt[0], title: stt[1] }, ic(stt[2], 12), h('span', { className: 'rm-item__stl' }, stt[1])) : null),
          it.s ? h('div', { className: 'rm-item__s' }, it.s) : null),
        h('div', { className: 'rm-item-bar', onPointerDown: function (e) { e.stopPropagation(); } },
          h('button', { className: 'rm-item-bar__btn', onClick: function (e) { e.stopPropagation(); if (_openSheet) _openSheet(selKind, 'view', it.title); } }, ic('file', 14), 'Detail'),
          // 삭제는 신규(type='new')이면서 한 번도 확정(등록)되지 않은 항목(status!=='reg')에서만 — 확정 이력이 생기면 영구히 숨김.
          (it.type === 'new' && it.status !== 'reg') ? h(React.Fragment, null,
            h('span', { className: 'rm-item-bar__sep' }),
            h('button', { className: 'rm-item-bar__btn is-danger', 'aria-label': 'Delete', title: 'Delete', onClick: function (e) { e.stopPropagation(); deleteItem(eq.id, it.key); } }, ic('delete', 14))) : null));
    });
    var equipRows = {};
    eq.items.forEach(function (it) { if (!itemIsTech(it)) equipRows[rowOf[it.key]] = 1; });
    var rails = Object.keys(equipRows).map(function (r) { return h('div', { className: 'rm-rail', key: 'rail' + r, style: { top: (parseInt(r, 10) * PITCH + 21) + 'px' } }); });
    // 빈공간 추가 어포던스 — 커서가 높인 행을 판별해 존(설비·요소기술)을 결정하고, 고스트를 그 행 카드 중앙에 맞춘다.
    var totalRows = Math.max(1, maxRow + 1);
    var equipRowKeys = Object.keys(equipRows).map(Number);
    var equipRowCount = equipRowKeys.length ? Math.max.apply(null, equipRowKeys) + 1 : 1;
    function laneZoneAt(e) {
      var rc = e.currentTarget.getBoundingClientRect();
      var m = Math.max(0, Math.min(MN - 1, Math.floor((e.clientX - rc.left) / rc.width * MN)));  // 고스트는 타겟·MTS와 동일하게 월 단위로 이동
      var row = Math.max(0, Math.min(totalRows - 1, Math.floor((e.clientY - rc.top) / PITCH)));
      var isEquip = row < equipRowCount;
      return { m: m, q: Math.floor(m / 3), row: row, isEquip: isEquip, centerY: row * PITCH + (isEquip ? 25 : 21) };  // 생성 프리셋은 월→분기
    }
    return h('div', { className: 'rm-lane', key: key, 'data-eq': eq.id },
      h('div', { className: 'rm-row rm-lane__row' },
        h('div', { className: 'rm-lab' },
          h('span', { className: 'rm-grip rm-lane__grip', title: 'Drag to reorder equipment · move to another group' }, ic('drag-handle-vertical', 16)),
          h('span', { className: 'rm-lab__t' }, eq.label),
          _mode === 'edit' ? h('span', { className: 'rm-lane-add-wrap' }, h(Tooltip, { label: 'Add equipment below', position: 'right' }, h(Button, { className: 'rm-lane-add', variant: 'ghost', size: 'sm', iconOnly: 'add', 'aria-label': 'Add equipment',
            onClick: function (e) { e.stopPropagation(); openAdd('equip', { gid: gid, idx: (typeof idx === 'number' ? idx + 1 : undefined) }); } }))) : null),
        h('div', { className: 'rm-track', 'data-eq': eq.id, style: { minHeight: (Math.max(1, maxRow + 1) * PITCH) + 'px' },
          onClick: _mode === 'edit' ? function (e) {
            if (e.target.closest && e.target.closest('.rm-item, .rm-item-bar')) return;
            var z = laneZoneAt(e);
            if (z.isEquip) openAdd('equipNode', { eqId: eq.id, preset: z.m });
            else openAdd('tech', { eqId: eq.id, preset: z.m });
          } : undefined,
          onMouseMove: _mode === 'edit' ? function (e) {
            var track = e.currentTarget;
            if (e.target.closest && e.target.closest('.rm-item, .rm-item-bar')) { var g0 = track.querySelector('.rme-ghost'); if (g0) g0.style.display = 'none'; return; }
            var z = laneZoneAt(e);
            var g = ghostEl(track); g.style.left = pctM(z.m) + '%'; g.style.top = z.centerY + 'px'; g.style.display = 'inline-flex';
          } : undefined,
          onMouseLeave: _mode === 'edit' ? function (e) { var g = e.currentTarget.querySelector('.rme-ghost'); if (g) g.style.display = 'none'; } : undefined },
          rails,
          h('svg', { className: 'rm-wires', 'data-wires': '1', 'aria-hidden': 'true' }),
          items)));
  }

  // MTS 그룹 = 타겟 지표(헤더) + 소속 Equipment 레인을 감싸는 컨테이너(드롭 타깃, 드래그 단위)
  function MTSGroup(group, key) {
    return h('div', { className: 'rm-group', key: group.id || key, 'data-group': group.id || key },
      h('div', { className: 'rm-group__mts' },
        h('span', { className: 'rm-grip rm-group__grip', title: 'Drag to move the whole MTS group (metrics + equipment)' }, ic('drag-handle-vertical', 16)),
        group.metrics.map(function (m, i) { return MtsMetric(m, i, group.id || key, i === group.metrics.length - 1); })),
      h('div', { className: 'rm-group__body' }, group.equips.map(function (eq, i) { return EquipLane(eq, eq.id || i, group.id || key, i); })),
      // 연결선 오버레이는 그룹의 'last' 자식이라야 함 — under(z0)가 레인 배경(같은 z0, tree 뒤)에 덮이지 않고 그 위·카드(z1) 아래에 놓인다.
      h('svg', { className: 'rm-gwires rm-gwires--under', 'aria-hidden': 'true' }),  // 설비→MTS 연결선: 레인 배경 위 · 카드 뒤
      h('svg', { className: 'rm-gwires rm-gwires--over', 'aria-hidden': 'true' }));  // 같은 선의 밴드 통과 구간만 밴드 위로(클립)
  }

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  //  아이템 인터랙션 — 흐름 연결선(SVG) · 포커스 하이라이트/딤 · 통일 그립 · 우측 리사이즈/연결
  //  (명세: 설비로드맵-인터랙션-명세.md)
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  var SVGNS = 'http://www.w3.org/2000/svg';
  // 런타임 변경 저장 — React 재렌더 후에도 리사이즈 폭/추가 연결을 다시 적용
  var STORE = { spans: {}, conns: [], mtsConns: [] };   // conns: 요소기술→설비(트랙 내) · mtsConns: 설비→MTS 노드(그룹 오버레이)

  // ── 선택/이동 상태 (제스처 분리 재설계) ──
  var _selKey = null;        // 현재 선택된 아이템 key
  var _mode = 'edit';        // 'edit'(수정 모드) | 'view'(조회) — 차수×권한에서 도출(데모는 작성 기간 가정=edit)
  var _setSelected = null;   // React 상태 setter (TimelineView가 등록 → 재렌더 트리거)
  var _bumpVersion = null;   // 이동/삭제 후 데이터 재렌더
  var _rmToastHook = null;   // 인라인 편집(리사이즈 등) 완료 토스트 — TimelineView가 연결
  var MOVE = null;           // 진행 중인 이동 드래그 컨텍스트
  var _focusKey = null;      // 현재 하이라이트(포커스)된 아이템 key — 대상이 바뀔 때만 갱신(깜빡임 방지)
  var _focusClearTimer = null;  // 빈 공간에 머물면 딤을 푸는 디바운스 타이머
  function setSelectedKey(k) { _selKey = k; if (_setSelected) _setSelected(k); }
  function bumpVersion() { if (_bumpVersion) _bumpVersion(); }

  // 데이터에서 아이템 찾기 (eqId + key)
  function findItem(eqId, key) {
    var res = null;
    RM.GROUPS.forEach(function (g) { g.equips.forEach(function (eq) { if (eq.id === eqId) eq.items.forEach(function (it) { if (it.key === key) res = { eq: eq, it: it }; }); }); });
    return res;
  }
  function findEq(eqId) { var r = null; RM.GROUPS.forEach(function (g) { g.equips.forEach(function (eq) { if (eq.id === eqId) r = eq; }); }); return r; }
  // 레인 내 존(zone) — 설비(레일) 행 수 / 요소기술 최소 행. 규칙 1 세로 제약에 사용.
  function laneZones(eqId) {
    var eq = findEq(eqId); if (!eq) return { equipRows: 1, techMin: 1 };
    var eL = eq.items.filter(function (it) { return !itemIsTech(it); }).map(function (it) { return it.lane || 0; });
    var tL = eq.items.filter(function (it) { return itemIsTech(it); }).map(function (it) { return it.lane || 0; });
    var equipRows = eL.length ? Math.max.apply(null, eL) + 1 : 1;
    var techMin = tL.length ? Math.min.apply(null, tL) : equipRows;
    return { equipRows: equipRows, techMin: techMin };
  }
  // 이동 확정 — 시작 분기 + 레인(행) + (교차 시) 소속 Equipment 변경
  function commitMove(key, srcEqId, dstEqId, start, row) {
    var src = findItem(srcEqId, key); if (!src) return;
    var it = src.it;
    src.eq.items = src.eq.items.filter(function (x) { return x !== it; });
    it.start = start; it.lane = Math.max(0, row);
    var dst = findEq(dstEqId) || src.eq;
    dst.items.push(it);
    bumpVersion();
  }
  function deleteItem(eqId, key) {
    var src = findItem(eqId, key); if (!src) return;
    src.eq.items = src.eq.items.filter(function (x) { return x.key !== key; });
    setSelectedKey(null);
    bumpVersion();
  }

  // 요소기술(from) 완료 → 설비(to) 적용: from 우측에서 나와 to 좌측으로 진입(finish-to-start).
  // 화살표 헤드 없이 Equipment 좌측 모서리에 닿도록 선만 그린다(꺾임은 Q커브로 라운드).
  function wireFlowD(sx, sy, ex, ey) {
    var endX = ex - 1;                          // Equipment 좌측 모서리 바로 앞까지
    if (Math.abs(ey - sy) < 2) return 'M ' + sx + ' ' + sy + ' L ' + endX + ' ' + sy;
    var fwd = ex >= sx;
    // riser(vertical) at horizontal midpoint so both bends get rounding room
    var mx = (sx + endX) / 2;
    var vdir = ey >= sy ? 1 : -1;
    var hdir1 = mx >= sx ? 1 : -1, hdir2 = endX >= mx ? 1 : -1;
    // radius capped by how much each segment can absorb (horizontal once, vertical both ends).
    // 곡선 반경은 EDS radius-5(12px)에 맞춤 — SVG path라 토큰 변수를 직접 못 써 동일 값을 상수로 둠.
    var r = Math.max(0, Math.min(12, Math.abs(mx - sx), Math.abs(endX - mx), Math.abs(ey - sy) / 2));
    return 'M ' + sx + ' ' + sy +
           ' H ' + (mx - hdir1 * r) +
           ' Q ' + mx + ' ' + sy + ' ' + mx + ' ' + (sy + vdir * r) +
           ' V ' + (ey - vdir * r) +
           ' Q ' + mx + ' ' + ey + ' ' + (mx + hdir2 * r) + ' ' + ey +
           ' L ' + endX + ' ' + ey;
  }
  function arrowRightD(x, y) { return 'M ' + x + ' ' + y + ' L ' + (x - 7) + ' ' + (y - 4) + ' L ' + (x - 7) + ' ' + (y + 4) + ' Z'; }  /* 미사용 — 화살표 헤드 제거(#25) */

  function deleteConn(eqId, from, to) {
    STORE.conns = STORE.conns.filter(function (c) { return !(c.eq === eqId && c.from === from && c.to === to); });
    var f = findItem(eqId, from); if (f && f.it.parent === to) f.it.parent = undefined;
    bumpVersion();
  }
  function drawWires(track) {
    var svg = track.querySelector('.rm-wires'); if (!svg) return;
    var items = [].slice.call(track.querySelectorAll('.rm-item'));
    var byKey = {}; items.forEach(function (i) { byKey[i.getAttribute('data-key')] = i; });
    var eqId = track.getAttribute('data-eq');
    // 링크: start = 요소기술(아래, 출발) · end = Equipment N-노드(위, 화살표 도착)
    var links = [];
    items.forEach(function (it) { var p = it.getAttribute('data-parent'); if (p && byKey[p]) links.push({ start: it.getAttribute('data-key'), end: p }); });
    STORE.conns.forEach(function (c) { if (c.eq === eqId && byKey[c.from] && byKey[c.to]) links.push({ start: c.from, end: c.to }); });
    // 같은 설비로 들어오는 요소기술이 여러 개면 진입 x를 분산
    var cnt = {}; links.forEach(function (l) { cnt[l.end] = (cnt[l.end] || 0) + 1; });
    var seen = {};
    var tr = track.getBoundingClientRect();
    svg.setAttribute('viewBox', '0 0 ' + tr.width + ' ' + tr.height);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    links.forEach(function (lk) {
      var techEl = byKey[lk.start], equipEl = byKey[lk.end]; if (!techEl || !equipEl) return;
      var er = equipEl.getBoundingClientRect(), cr = techEl.getBoundingClientRect();
      var equipL = er.left - tr.left, equipCy = er.top - tr.top + er.height / 2;
      var techR = cr.right - tr.left, techCy = cr.top - tr.top + cr.height / 2;
      var n = cnt[lk.end], i = (seen[lk.end] || 0); seen[lk.end] = i + 1;
      // 같은 설비로 여러 요소기술이 들어올 때: 진입 높이 분산(Equipment 좌측 모서리)
      var ey = equipCy + (i - (n - 1) / 2) * 8;
      ey = Math.max(er.top - tr.top + 8, Math.min(er.bottom - tr.top - 8, ey));
      var g = document.createElementNS(SVGNS, 'g'); g.setAttribute('class', 'rm-wire');
      g.setAttribute('data-from', lk.start); g.setAttribute('data-to', lk.end);
      var d = wireFlowD(techR, techCy, equipL, ey);
      var hit = document.createElementNS(SVGNS, 'path'); hit.setAttribute('class', 'hit'); hit.setAttribute('d', d);
      var ln = document.createElementNS(SVGNS, 'path'); ln.setAttribute('class', 'ln'); ln.setAttribute('d', d);
      g.appendChild(hit); g.appendChild(ln);
      // 삭제(⊖)는 수정 모드에서만 — 조회 모드에서는 아예 그리지 않아 호버·클릭 삭제가 불가.
      if (_mode === 'edit') {
        var mx = (techR + equipL) / 2, my = (techCy + ey) / 2;   // 삭제 버튼 — 선 중점(호버 시 노출)
        var del = document.createElementNS(SVGNS, 'g'); del.setAttribute('class', 'rm-wire-del'); del.setAttribute('transform', 'translate(' + mx + ',' + my + ')');
        var cir = document.createElementNS(SVGNS, 'circle'); cir.setAttribute('r', '8');
        var xp = document.createElementNS(SVGNS, 'path'); xp.setAttribute('d', 'M -3 -3 L 3 3 M 3 -3 L -3 3');
        del.appendChild(cir); del.appendChild(xp);
        (function (from, to) { del.addEventListener('click', function (ev) { ev.stopPropagation(); deleteConn(eqId, from, to); }); })(lk.start, lk.end);
        g.appendChild(del);
      }
      svg.appendChild(g);
    });
  }
  // 설비→MTS 연결선: 카드 우측 → 거터에서 라이저 → 노드 y에서 수평 도킹(카드 본체 회피, 둥근 모서리).
  function wireEqMts(sx, sy, bx, ex, ey) {
    var vdir = ey >= sy ? 1 : -1;
    var hdir = ex >= bx ? 1 : -1;
    var r = Math.max(0, Math.min(10, Math.abs(ey - sy) / 2, Math.abs(ex - bx) / 2, Math.abs(bx - sx)));
    if (Math.abs(ex - bx) < 1) return 'M ' + sx + ' ' + sy + ' H ' + bx + ' V ' + ey;
    return 'M ' + sx + ' ' + sy +
           ' H ' + (bx - r) +
           ' Q ' + bx + ' ' + sy + ' ' + bx + ' ' + (sy + vdir * r) +
           ' V ' + (ey - vdir * r) +
           ' Q ' + bx + ' ' + ey + ' ' + (bx + hdir * r) + ' ' + ey +
           ' H ' + ex;
  }
  function deleteMtsConn(gid, from, mkey) {
    STORE.mtsConns = STORE.mtsConns.filter(function (c) { return !(c.gid === gid && c.from === from && c.mkey === mkey); });
    bumpVersion();
  }
  // 그룹 오버레이에 설비→MTS 연결선을 그림. 밴드(sticky)를 덮는 z17 레이어라 노드 하단 둘레에 도킹(노드는 아래층이라 선이 노드를 가리지 않음).
  // 설비→MTS 연결선 — 이중 레이어로 카드 위 침범 문제 해결.
  //  · under(카드 뒤): 레인 구간을 지날 때 카드에 가려짐 → 선이 카드 박스 위로 튀지 않음. 히트영역·삭제도 여기(거터라 클릭 가능).
  //  · over(밴드 위): 같은 선을 그리되 MTS 밴드(sticky·불투명)의 세로 구간만 clip 해서 밴드 위에만 노출 → 밴드가 선을 가리지 않음.
  function drawGroupWires(group) {
    var under = group.querySelector('.rm-gwires--under');
    var over = group.querySelector('.rm-gwires--over');
    if (!under || !over) return;
    var gid = group.getAttribute('data-group');
    var gr = group.getBoundingClientRect();
    var vb = '0 0 ' + gr.width + ' ' + gr.height;
    under.setAttribute('viewBox', vb); over.setAttribute('viewBox', vb);
    while (under.firstChild) under.removeChild(under.firstChild);
    while (over.firstChild) over.removeChild(over.firstChild);
    // over 레이어를 밴드의 현재(스크롤 반영) 세로 구간으로 클립
    var band = group.querySelector('.rm-group__mts');
    if (band) {
      var br = band.getBoundingClientRect();
      var top = Math.max(0, br.top - gr.top), bot = Math.max(0, gr.height - (br.bottom - gr.top));
      over.style.clipPath = 'inset(' + top + 'px 0 ' + bot + 'px 0)';
    } else { over.style.clipPath = ''; }
    STORE.mtsConns.forEach(function (c) {
      if (c.gid !== gid) return;
      var src = group.querySelector('.rm-item[data-key="' + c.from + '"]');
      var tgt = group.querySelector('.rme-mtspt[data-mkey="' + c.mkey + '"]');
      if (!src || !tgt) return;
      var node = tgt.querySelector('.rme-mtspt__node') || tgt;
      var sr = src.getBoundingClientRect(), nr = node.getBoundingClientRect();
      var sx = sr.right - gr.left, sy = sr.top + sr.height / 2 - gr.top;        // 카드 우측 중앙(연결 포트와 동일 변)
      var nx = nr.left + nr.width / 2 - gr.left, ny = nr.top + nr.height / 2 - gr.top;
      var rad = nr.width / 2;
      var bx = sx + 16;                                                         // 카드 우측 거터(카드 본체 회피)
      var ex = nx >= bx ? nx - rad - 3 : nx + rad + 3;                          // 노드 둘레 + 3px 간격(가장자리 침범 방지)
      var d = wireEqMts(sx, sy, bx, ex, ny);
      // under: 상호작용 그룹(hit + line + 삭제)
      var g = document.createElementNS(SVGNS, 'g'); g.setAttribute('class', 'rm-wire rm-wire--mts');
      g.setAttribute('data-from', c.from); g.setAttribute('data-mkey', c.mkey);
      var hit = document.createElementNS(SVGNS, 'path'); hit.setAttribute('class', 'hit'); hit.setAttribute('d', d);
      var ln = document.createElementNS(SVGNS, 'path'); ln.setAttribute('class', 'ln'); ln.setAttribute('d', d);
      g.appendChild(hit); g.appendChild(ln);
      if (_mode === 'edit') {
        var mx = bx, myd = (sy + ny) / 2;
        var del = document.createElementNS(SVGNS, 'g'); del.setAttribute('class', 'rm-wire-del'); del.setAttribute('transform', 'translate(' + mx + ',' + myd + ')');
        var cir = document.createElementNS(SVGNS, 'circle'); cir.setAttribute('r', '8');
        var xp = document.createElementNS(SVGNS, 'path'); xp.setAttribute('d', 'M -3 -3 L 3 3 M 3 -3 L -3 3');
        del.appendChild(cir); del.appendChild(xp);
        (function (from, mkey) { del.addEventListener('click', function (ev) { ev.stopPropagation(); deleteMtsConn(gid, from, mkey); }); })(c.from, c.mkey);
        g.appendChild(del);
      }
      under.appendChild(g);
      // over: 같은 선의 시각 복제(밴드 구간만 clip 노출). data-* 로 포커스 강조 동기화.
      var go = document.createElementNS(SVGNS, 'g'); go.setAttribute('class', 'rm-wire rm-wire--mts');
      go.setAttribute('data-from', c.from); go.setAttribute('data-mkey', c.mkey);
      var lno = document.createElementNS(SVGNS, 'path'); lno.setAttribute('class', 'ln'); lno.setAttribute('d', d);
      go.appendChild(lno);
      over.appendChild(go);
    });
  }
  // MTS 마커 라벨이 트랙 우측 밖으로 나가는 경우'only' 앵커를 뒤집어(값을 노드 왼쪽으로) 짤림을 막는다.
  //  기본(좌측 앵커, 값 우측 흐름)으로 되돌려 자연 폭을 실측한 뒤, 우측을 넘칠 때만 우측 앵커 + row-reverse로 전환.
  //  결정 근거가 앵커와 무관한 실측이라 재실행해도 진동하지 않는다.
  function adjustMtsEdges(root) {
    [].slice.call(root.querySelectorAll('.rme-mtrack')).forEach(function (track) {
      var tr = track.getBoundingClientRect();
      [].slice.call(track.querySelectorAll('.rme-mtspt')).forEach(function (mk) {
        var pm = parseFloat(mk.getAttribute('data-pm')) || 0;
        mk.classList.remove('is-edge-r'); mk.style.left = pm + '%'; mk.style.right = '';
        if (mk.getBoundingClientRect().right > tr.right - 2) {
          mk.classList.add('is-edge-r'); mk.style.left = 'auto'; mk.style.right = (100 - pm) + '%';
        }
      });
    });
  }
  function drawAll(root) {
    [].slice.call(root.querySelectorAll('.rm-track')).forEach(drawWires);
    [].slice.call(root.querySelectorAll('.rm-group')).forEach(drawGroupWires);
    adjustMtsEdges(root);
  }
  function applyStored(root) {
    Object.keys(STORE.spans).forEach(function (key) {
      var el = root.querySelector('.rm-item[data-key="' + key + '"]'); if (!el) return;
      el.style.width = 'calc(' + (STORE.spans[key] / RM.QN * 100) + '% - 6px)';
      el.setAttribute('data-span', STORE.spans[key]);
    });
  }

  // 연관 키(조상 + 자손) — 트랙 범위 내
  function relatedKeys(track, key) {
    var items = [].slice.call(track.querySelectorAll('.rm-item'));
    // 무방향 인접 그래프 — 어느 노드를 호버하든 같은 연결 체인(설비+매칭 요소기술 모두)이 잡히도록
    var adj = {};
    function link(a, b) { (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); }
    items.forEach(function (it) {
      var k = it.getAttribute('data-key'), p = it.getAttribute('data-parent');
      if (p) link(k, p);
    });
    STORE.conns.forEach(function (c) { if (c.eq === track.getAttribute('data-eq')) link(c.from, c.to); });
    var set = {}; set[key] = true;
    var stack = [key]; while (stack.length) { var x = stack.pop(); (adj[x] || []).forEach(function (n) { if (!set[n]) { set[n] = true; stack.push(n); } }); }
    return set;
  }
  function clearTransient(root) {
    root.querySelectorAll('.is-grabz').forEach(function (e) { e.classList.remove('is-grabz'); });
    root.querySelectorAll('.is-rowgrab').forEach(function (e) { e.classList.remove('is-rowgrab'); });
    root.querySelectorAll('.rm-item.is-focus, .rm-item.is-rel').forEach(function (e) { e.classList.remove('is-focus', 'is-rel'); });
    root.querySelectorAll('.rme-mtspt.is-rel').forEach(function (e) { e.classList.remove('is-rel'); });
    root.classList.remove('has-focus');
    root.querySelectorAll('.has-focus').forEach(function (e) { e.classList.remove('has-focus'); });
    root.querySelectorAll('.rm-wire.is-hot').forEach(function (e) { e.classList.remove('is-hot'); });
    _focusKey = null;
    if (_focusClearTimer) { clearTimeout(_focusClearTimer); _focusClearTimer = null; }
  }
  function focusItem(item) {
    var track = item.closest('.rm-track'); if (!track) return;
    var gantt = track.closest('.rm-gantt') || track; gantt.classList.add('has-focus'); item.classList.add('is-focus');
    var rel = relatedKeys(track, item.getAttribute('data-key'));
    track.querySelectorAll('.rm-item').forEach(function (el) { if (el !== item && rel[el.getAttribute('data-key')]) el.classList.add('is-rel'); });
    track.querySelectorAll('.rm-wire').forEach(function (w) { if (rel[w.getAttribute('data-from')] && rel[w.getAttribute('data-to')]) w.classList.add('is-hot'); });
    // 설비→MTS 연결선(그룹 오버레이) + 연결된 MTS 노드도 같은 체인으로 강조
    var group = item.closest('.rm-group');
    if (group) {
      group.querySelectorAll('.rm-wire--mts').forEach(function (w) {
        if (!rel[w.getAttribute('data-from')]) return;
        w.classList.add('is-hot');
        var node = group.querySelector('.rme-mtspt[data-mkey="' + w.getAttribute('data-mkey') + '"]');
        if (node) node.classList.add('is-rel');
      });
    }
  }
  // 그립(통일) + 포커스 — 직접 호버한 가장 안쪽 단위 하나에만 (이동 중에는 정지).
  //  히스테리시스: 대상 아이템이 'only when changed' 초기화·재칠한다. 같은 카드 위 이동이나
  //  카드 사이 간극(조회 모드)에서는 마지막 포커스를 유지해, mousemove마다 전체 딤이
  //  껐다 켜지며 깜빡이던 문제를 없앤다.
  function onGanttMove(e) {
    if (MOVE || _unitDrag) return;
    var root = e.currentTarget;
    var item = e.target.closest('.rm-item');
    if (item && root.contains(item)) {
      if (_focusClearTimer) { clearTimeout(_focusClearTimer); _focusClearTimer = null; }
      var key = item.getAttribute('data-key');
      if (key === _focusKey) return;                                  // 같은 카드 — 재계산/재칠 없음
      clearTransient(root); focusItem(item); _focusKey = key;
      return;
    }
    if (_mode !== 'edit') {                                           // 조회: 간극을 빠르게 지나면 유지, 빈 공간에 머물면 겤우 자동 해제
      if (_focusKey && !_focusClearTimer) {
        _focusClearTimer = setTimeout(function () { _focusClearTimer = null; clearTransient(root); }, 160);
      }
      return;
    }
    // 편집: 그립 하이라이트는 즉시 갱신하되, 포커스 딤은 조회와 동일하게 디바운스로 유지해
    //  간극을 빠르게 지날 때 전체 딤이 껐다 켜지며 깜빡이던 문제를 없앤다.
    root.querySelectorAll('.is-grabz').forEach(function (el) { el.classList.remove('is-grabz'); });
    root.querySelectorAll('.is-rowgrab').forEach(function (el) { el.classList.remove('is-rowgrab'); });
    if (_focusKey && !_focusClearTimer) {
      _focusClearTimer = setTimeout(function () { _focusClearTimer = null; clearTransient(root); }, 160);
    }
    var grpGrip = e.target.closest('.rm-group__grip');                 // 게터(밴드 좌측 레일) = 그룹 전체 스코프
    if (grpGrip) { var gg = grpGrip.closest('.rm-group'); if (gg) gg.classList.add('is-grabz'); return; }
    var mgrip = e.target.closest('.rm-mts-grip');                     // 지표 행 = 그립에서만 단일 행 스코프(버튼·라벨 hover와 분리)
    if (mgrip) { var mr = mgrip.closest('.rm-row--mts'); if (mr) mr.classList.add('is-rowgrab'); return; }
    var lgrip = e.target.closest('.rm-lane__grip');                   // Equipment = 그립에서만 레인 스코프(버튼·라벨 hover와 분리)
    if (lgrip) { var lane = lgrip.closest('.rm-lane'); if (lane && root.contains(lane)) lane.classList.add('is-grabz'); }
  }

  function monthLabel(qEnd) {
    var totalM = Math.round(qEnd * 3); var mIdx = Math.max(0, totalM - 1);
    var y = RM.YEARS[Math.floor(mIdx / 12)] || RM.YEARS[RM.YEARS.length - 1];
    return y + '. ' + ((mIdx % 12) + 1) + '';
  }
  function ensureModifyTag(item) {
    if (item.querySelector('.rm-tag')) return;
    var t = document.createElement('span'); t.className = 'rm-tag rm-tag--modify'; t.textContent = '수정';
    item.insertBefore(t, item.firstChild);
  }
  // 우측 리사이즈 — 분기 스냅 + 종료분기 툴팁 + 완료 시 수정 태그
  function startResize(e, item) {
    e.preventDefault(); e.stopPropagation();
    var track = item.closest('.rm-track'), root = track.closest('.rm-gantt');
    var tr = track.getBoundingClientRect(), mW = tr.width / (RM.QN * 3);
    var start = parseFloat(item.getAttribute('data-start')) || 0;
    var f0 = findItem(item.getAttribute('data-eq'), item.getAttribute('data-key'));
    var prevSpan = f0 ? f0.it.span : null, prevType = f0 ? f0.it.type : null, moved = false;
    var tip = document.createElement('div'); tip.className = 'rm-tip'; track.appendChild(tip);
    function mv(ev) {
      var qEnd = Math.round((ev.clientX - tr.left) / mW) / 3; qEnd = Math.max(start + 1 / 3, Math.min(RM.QN, qEnd));
      var span = qEnd - start;
      if (Math.abs(span - (prevSpan || 0)) > 1e-6) moved = true;
      item.style.width = 'calc(' + (span / RM.QN * 100) + '% - 6px)';
      item.setAttribute('data-span', span); STORE.spans[item.getAttribute('data-key')] = span;
      tip.textContent = monthLabel(qEnd);
      tip.style.left = (qEnd / RM.QN * 100) + '%'; tip.style.top = (item.offsetTop + item.offsetHeight / 2) + 'px';
      drawWires(track);
    }
    function up() {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (tip.parentNode) tip.parentNode.removeChild(tip);
      if (moved) armClickSuppress();
      var f = findItem(item.getAttribute('data-eq'), item.getAttribute('data-key'));
      if (f) {
        f.it.span = parseFloat(item.getAttribute('data-span')) || f.it.span;
        if (!f.it.type) f.it.type = 'modify';
        if (moved && _rmToastHook) {
          var itRef = f.it, titleTxt = itRef.title;
          _rmToastHook(titleTxt + ' item duration changed.', function () {
            itRef.span = prevSpan; itRef.type = prevType; bumpVersion();
          }, 'success');
        }
      }
      bumpVersion();   // 데이터 반영 후 재패킹 → 겹치면 뒤 아이템이 내려가고, 공간 생기면 올라옴
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  // 우측 밖 포트 — 연결 생성. 대상 = 같은 트랙 아이템(요소기술↔설비) 또는 같은 그룹의 MTS 노드(설비→MTS).
  // 라이브 미리보기는 over 레이어(밴드 위)에 그리되, 드래그 동안 clip을 풀어 전체가 보이게 하고 up 시 drawGroupWires가 다시 클립한다.
  function startConnect(e, item) {
    e.preventDefault(); e.stopPropagation();
    var track = item.closest('.rm-track');
    var group = item.closest('.rm-group');
    var gsvg = group.querySelector('.rm-gwires--over');
    var gr = group.getBoundingClientRect(), sr = item.getBoundingClientRect();
    var ax = sr.right - gr.left + 1, ay = sr.top - gr.top + sr.height / 2;
    gsvg.setAttribute('viewBox', '0 0 ' + gr.width + ' ' + gr.height);
    gsvg.style.clipPath = '';   // 드래그 중 전체 노출
    var live = document.createElementNS(SVGNS, 'path'); live.setAttribute('class', 'ln'); live.setAttribute('stroke', 'var(--border-brand)'); live.setAttribute('stroke-dasharray', '5 4'); live.setAttribute('fill', 'none'); gsvg.appendChild(live);
    var target = null, tkind = null;
    function clearHi() { if (target) target.classList.remove('is-droptarget', 'is-conntarget'); }
    function mv(ev) {
      var cx = ev.clientX - gr.left, cy = ev.clientY - gr.top;
      live.setAttribute('d', 'M ' + ax + ' ' + ay + ' C ' + (ax + 44) + ' ' + ay + ' ' + (cx - 44) + ' ' + cy + ' ' + cx + ' ' + cy);
      var el = document.elementFromPoint(ev.clientX, ev.clientY);
      var di = el && el.closest('.rm-item');
      var mn = el && el.closest('.rme-mtspt');
      var nextT = null, nextK = null;
      if (di && di !== item && track.contains(di)) { nextT = di; nextK = 'item'; }
      else if (mn && group.contains(mn)) { nextT = mn; nextK = 'mts'; }
      if (nextT !== target) {
        clearHi();
        target = nextT; tkind = nextK;
        if (target) target.classList.add(tkind === 'item' ? 'is-droptarget' : 'is-conntarget');
      }
    }
    function up() {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      armClickSuppress();
      if (live.parentNode) live.parentNode.removeChild(live);
      if (target && tkind === 'item') {
        target.classList.remove('is-droptarget');
        STORE.conns.push({ eq: track.getAttribute('data-eq'), from: item.getAttribute('data-key'), to: target.getAttribute('data-key') });
        ensureModifyTag(target);
      } else if (target && tkind === 'mts') {
        target.classList.remove('is-conntarget');
        var gid = group.getAttribute('data-group'), from = item.getAttribute('data-key'), mkey = target.getAttribute('data-mkey');
        if (!STORE.mtsConns.some(function (c) { return c.gid === gid && c.from === from && c.mkey === mkey; })) {
          STORE.mtsConns.push({ gid: gid, eqId: item.getAttribute('data-eq'), from: from, mkey: mkey });
        }
      }
      drawWires(track); drawGroupWires(group);
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  // ── pointerdown: 우선순위 = 리사이즈 핸들 > 연결 포트 > 툴바 > 바디(클릭/이동) > 빈공간(해제) ──
  function onGanttDown(e) {
    if (e.button !== 0) return;
    if (_mode !== 'edit') return;                                 // 조회 모드: 선택·이동·리사이즈·연결 없음 (클릭은 onGanttClick이 시트 열기)
    var laneGrip = e.target.closest('.rm-lane__grip'); if (laneGrip) { startLaneDrag(e, laneGrip.closest('.rm-lane')); return; }
    var grpGrip = e.target.closest('.rm-group__grip'); if (grpGrip) { startGroupDrag(e, grpGrip.closest('.rm-group')); return; }
    var mGrip = e.target.closest('.rm-mts-grip'); if (mGrip) { var mrow0 = mGrip.closest('.rm-row--mts'); if (mrow0) { startMetricDrag(e, mrow0); return; } }
    var rz = e.target.closest('.rm-item__resize'); if (rz) { startResize(e, rz.closest('.rm-item')); return; }
    var dot = e.target.closest('.rm-item__dot'); if (dot) { startConnect(e, dot.closest('.rm-item')); return; }
    if (e.target.closest('.rm-item-bar')) return;                 // 툴바는 버튼이 처리
    var item = e.target.closest('.rm-item');
    if (item && e.currentTarget.contains(item)) { startMaybeMove(e, item); return; }
    setSelectedKey(null);                                          // 빈 공간 → 선택 해제
  }
  // 조회 모드 단일 클릭 = 상세 시트 열기(읽기 주 동작). 수정 모드 클릭은 선택(pointerup에서 처리)이므로 무시.
  function onGanttClick(e) {
    if (_mode === 'edit') return;
    var item = e.target.closest('.rm-item'); if (!item) return;
    var kind = item.getAttribute('data-parent') ? 'tech' : 'equip';
    var titleEl = item.querySelector('.rm-item__t');
    if (_openSheet) _openSheet(kind, 'view', titleEl ? titleEl.textContent : '');
  }

  // 바디 누름 → 임계값(4px) 넘으면 이동, 아니면 클릭=선택
  function startMaybeMove(e, item) {
    var sx = e.clientX, sy = e.clientY, key = item.getAttribute('data-key'), moved = false;
    var track = item.closest('.rm-track');
    function mv(ev) {
      if (!moved && Math.abs(ev.clientX - sx) < 4 && Math.abs(ev.clientY - sy) < 4) return;
      if (!moved) { moved = true; beginMove(item, track, sx, sy); }
      duringMove(ev);
    }
    function up(ev) {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (moved) { armClickSuppress(); endMove(ev); } else setSelectedKey(key);            // 이동 없으면 클릭=선택
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }

  // 이동 시작 — 고스트 생성, 원본은 흐리게
  function beginMove(item, track, sx, sy) {
    var root = track.closest('.rm-gantt'); root.classList.add('is-moving');
    var rect = item.getBoundingClientRect();
    var ghost = item.cloneNode(true);
    ghost.classList.remove('is-selected', 'is-focus', 'is-rel'); ghost.classList.add('rm-ghost');
    ghost.style.cssText = 'position:fixed;left:' + rect.left + 'px;top:' + rect.top + 'px;width:' + rect.width + 'px;height:' + rect.height + 'px;margin:0;';
    document.body.appendChild(ghost);
    item.classList.add('is-dragging');
    MOVE = { item: item, root: root, key: item.getAttribute('data-key'), ghost: ghost,
      dx: sx - rect.left, dy: sy - rect.top, w: rect.width, h: rect.height,
      srcEq: track.getAttribute('data-eq'), span: parseFloat(item.getAttribute('data-span')) || 1, isTech: item.getAttribute('data-kind') === 'tech',
      dropEq: track.getAttribute('data-eq'), dropStart: parseFloat(item.getAttribute('data-start')) || 0, dropRow: 0, line: null };
  }
  // 이동 중 — 고스트 추종 + 대상 트랙/삽입행 미리보기(가로 분기 스냅)
  function duringMove(ev) {
    if (!MOVE) return;
    MOVE.ghost.style.left = (ev.clientX - MOVE.dx) + 'px';
    MOVE.ghost.style.top = (ev.clientY - MOVE.dy) + 'px';
    MOVE.root.querySelectorAll('.rm-track.is-drop, .rm-track.is-blocked').forEach(function (t) { t.classList.remove('is-drop', 'is-blocked'); });
    if (MOVE.line) { MOVE.line.remove(); MOVE.line = null; }
    var under = document.elementFromPoint(ev.clientX, ev.clientY);
    var track = under && under.closest('.rm-track');
    if (!track || !MOVE.root.contains(track)) { MOVE.dropEq = null; return; }
    // 규칙 1 — Equipment 아이템은 자기 라인 안에서만(다른 Equipment 영역 금지)
    if (!MOVE.isTech && track.getAttribute('data-eq') !== MOVE.srcEq) { track.classList.add('is-blocked'); MOVE.dropEq = null; return; }
    track.classList.add('is-drop');
    var tr = track.getBoundingClientRect(), mW = tr.width / (RM.QN * 3);
    var q = Math.round((ev.clientX - MOVE.dx - tr.left) / mW) / 3;   // 월 단위 스냅(분기=3개월)
    q = Math.max(0, Math.min(RM.QN - MOVE.span, q));
    var row = Math.max(0, Math.round((ev.clientY - MOVE.dy - tr.top) / PITCH));
    var z = laneZones(track.getAttribute('data-eq'));
    if (!MOVE.isTech) row = Math.max(0, Math.min(row, z.equipRows));    // 설비: 자기 존에서 스택(겹치면 한 행 추가 · 요소기술은 렌더에서 함께 하강)
    else row = Math.max(row, z.equipRows);                             // 요소기술: 설비(레일) 행 침범 금지
    MOVE.dropEq = track.getAttribute('data-eq'); MOVE.dropStart = q; MOVE.dropRow = row;
    if (!MOVE.isTech) {
      var v = document.createElement('div'); v.className = 'rm-vdrop';
      v.style.left = 'calc(' + (q / RM.QN * 100) + '% + 3px)';
      v.style.top = (row * PITCH) + 'px';
      track.appendChild(v); MOVE.line = v;
    } else {
      var line = document.createElement('div'); line.className = 'rm-drop-line';
      line.style.top = (row * PITCH) + 'px';
      line.style.left = 'calc(' + (q / RM.QN * 100) + '% + 3px)';
      line.style.width = 'calc(' + (MOVE.span / RM.QN * 100) + '% - 6px)';
      track.appendChild(line); MOVE.line = line;
    }
  }
  function endMove(ev) {
    if (!MOVE) return;
    var m = MOVE; MOVE = null;
    if (m.ghost) m.ghost.remove();
    if (m.line) m.line.remove();
    m.root.classList.remove('is-moving');
    m.root.querySelectorAll('.rm-track.is-drop').forEach(function (t) { t.classList.remove('is-drop'); });
    m.item.classList.remove('is-dragging');
    if (m.dropEq) { setSelectedKey(m.key); commitMove(m.key, m.srcEq, m.dropEq, m.dropStart, m.dropRow); }
  }

  // ── 설비/MTS 그립 드래그 (규칙 2·3) — 하위 포함 이동 ──
  var _unitDrag = false;
  function makeDragChip(name) {
    var c = document.createElement('div'); c.className = 'rm-dragchip';
    c.innerHTML = '<span class="rm-dragchip__g"><svg aria-hidden="true"><use href="#i-drag-handle-vertical"/></svg></span><span class="rm-dragchip__t"></span>';
    c.querySelector('.rm-dragchip__t').textContent = name;
    return c;
  }
  function rowLine(root, ref, after) {
    var line = document.createElement('div'); line.className = 'rm-row-dropline';
    var gr = root.getBoundingClientRect(), rr = ref.getBoundingClientRect();
    line.style.top = ((after ? rr.bottom : rr.top) - gr.top) + 'px';
    root.appendChild(line); return line;
  }
  // 규칙 2 — Equipment 레인: 하위 요소기술 포함, MTS 내 순서 / 다른 MTS로
  function startLaneDrag(e, lane) {
    if (!lane) return; e.preventDefault();
    var root = lane.closest('.rm-gantt'); if (!root) return;
    var srcEq = lane.getAttribute('data-eq');
    var sx = e.clientX, sy = e.clientY, started = false, chip = null;
    var target = null, line = null;
    function begin() {
      started = true;
      _unitDrag = true; root.classList.add('is-moving'); lane.classList.add('is-dragging'); clearTransient(root);
      var nm = lane.querySelector('.rm-lane__t'); chip = makeDragChip(nm ? nm.textContent : 'Equipment');
      document.body.appendChild(chip);
    }
    function mv(ev) {
      if (!started) { if (Math.abs(ev.clientX - sx) < 4 && Math.abs(ev.clientY - sy) < 4) return; begin(); }
      chip.style.left = (ev.clientX + 12) + 'px'; chip.style.top = (ev.clientY + 14) + 'px';
      if (line) { line.remove(); line = null; }
      // 1) 커서가 속한 MTS 그룹을 그룹 세로 범위로 결정 — 설비가 0개인 그룹도 대상이 되도록.
      var groups = [].slice.call(root.querySelectorAll('.rm-group'));
      var grp = null;
      for (var gi = 0; gi < groups.length; gi++) { if (ev.clientY < groups[gi].getBoundingClientRect().bottom) { grp = groups[gi]; break; } }
      if (!grp && groups.length) grp = groups[groups.length - 1];
      if (!grp) { target = null; return; }
      var gid = grp.getAttribute('data-group');
      // 2) 그 그룹의 Equipment 레인들 사이에서 삽입 위치 결정.
      var lanes = [].slice.call(grp.querySelectorAll('.rm-lane'));
      var before = null;
      for (var i = 0; i < lanes.length; i++) { var r = lanes[i].getBoundingClientRect(); if (ev.clientY < r.top + r.height / 2) { before = lanes[i]; break; } }
      if (before) { target = { group: gid, before: before.getAttribute('data-eq') }; line = rowLine(root, before, false); }
      else if (lanes.length) { target = { group: gid, before: null }; line = rowLine(root, lanes[lanes.length - 1], true); }
      else { target = { group: gid, before: null }; line = rowLine(root, grp.querySelector('.rm-group__mts'), true); }   // Equipment 0개 그룹 — MTS 밴드 하단에 드롭
    }
    function up() {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (line) line.remove(); if (chip) chip.remove(); _unitDrag = false; root.classList.remove('is-moving'); lane.classList.remove('is-dragging');
      if (started) armClickSuppress();
      if (started && target) commitLaneMove(srcEq, target.group, target.before);
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  function commitLaneMove(srcEqId, groupId, beforeEqId) {
    if (srcEqId === beforeEqId) return;
    var src = null; RM.GROUPS.forEach(function (g) { g.equips.forEach(function (eq, i) { if (eq.id === srcEqId) src = { g: g, i: i, eq: eq }; }); });
    var dg = RM.GROUPS.filter(function (g) { return g.id === groupId; })[0];
    if (!src || !dg) return;
    src.g.equips.splice(src.i, 1);
    var idx = beforeEqId ? dg.equips.findIndex(function (x) { return x.id === beforeEqId; }) : dg.equips.length;
    if (idx < 0) idx = dg.equips.length;
    dg.equips.splice(idx, 0, src.eq);
    bumpVersion();
  }
  // 규칙 3 — MTS 그룹: 하위 Equipment 포함, 순서 이동 vs 병합 구분
  function startGroupDrag(e, group) {
    if (!group) return; e.preventDefault();
    var root = group.closest('.rm-gantt'); if (!root) return;
    var srcG = group.getAttribute('data-group');
    var sx = e.clientX, sy = e.clientY, started = false, chip = null;
    var target = null, line = null;
    function clearMerge() { root.querySelectorAll('.rm-group.is-mergetarget').forEach(function (g) { g.classList.remove('is-mergetarget'); }); }
    function begin() {
      started = true;
      _unitDrag = true; root.classList.add('is-moving'); group.classList.add('is-dragging'); clearTransient(root);
      chip = makeDragChip('MTS group'); document.body.appendChild(chip);
    }
    function mv(ev) {
      if (!started) { if (Math.abs(ev.clientX - sx) < 4 && Math.abs(ev.clientY - sy) < 4) return; begin(); }
      chip.style.left = (ev.clientX + 12) + 'px'; chip.style.top = (ev.clientY + 14) + 'px';
      if (line) { line.remove(); line = null; } clearMerge();
      var under = document.elementFromPoint(ev.clientX, ev.clientY);
      var hd = under && under.closest('.rm-group__mts'); var og = hd && hd.closest('.rm-group');
      if (og && og.getAttribute('data-group') !== srcG) {
        og.classList.add('is-mergetarget'); chip.classList.add('is-merge'); chip.querySelector('.rm-dragchip__t').textContent = 'Merge';
        target = { mode: 'merge', group: og.getAttribute('data-group') };
      } else {
        var groups = [].slice.call(root.querySelectorAll('.rm-group')); var before = null;
        for (var i = 0; i < groups.length; i++) { var r = groups[i].getBoundingClientRect(); if (ev.clientY < r.top + r.height / 2) { before = groups[i]; break; } }
        var ref = before || groups[groups.length - 1]; line = rowLine(root, ref, !before);
        chip.classList.remove('is-merge'); chip.querySelector('.rm-dragchip__t').textContent = 'Reorder';
        target = { mode: 'reorder', before: before ? before.getAttribute('data-group') : null };
      }
    }
    function up() {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (line) line.remove(); if (chip) chip.remove(); clearMerge(); _unitDrag = false; root.classList.remove('is-moving'); group.classList.remove('is-dragging');
      if (started) armClickSuppress();
      if (started && target) commitGroupMove(srcG, target);
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  function commitGroupMove(srcG, target) {
    var si = RM.GROUPS.findIndex(function (g) { return g.id === srcG; }); if (si < 0) return;
    if (target.mode === 'merge' && target.group !== srcG) {
      var dst = RM.GROUPS.filter(function (g) { return g.id === target.group; })[0];
      if (dst) { dst.metrics = dst.metrics.concat(RM.GROUPS[si].metrics); dst.equips = dst.equips.concat(RM.GROUPS[si].equips); RM.GROUPS.splice(si, 1); }
    } else if (target.mode === 'reorder') {
      var moving = RM.GROUPS.splice(si, 1)[0];
      var idx = target.before ? RM.GROUPS.findIndex(function (g) { return g.id === target.before; }) : RM.GROUPS.length;
      if (idx < 0) idx = RM.GROUPS.length;
      RM.GROUPS.splice(idx, 0, moving);
    }
    bumpVersion();
  }
  // 규칙 1 — 개별 MTS 지표 행: 같은 밴드 내 재정렬 + 다른 MTS 그룹 밴드로 이동(그룹 간 이동 허용)
  function startMetricDrag(e, row) {
    if (!row) return; e.preventDefault();
    var root = row.closest('.rm-gantt'); if (!root) return;
    var srcGid = row.getAttribute('data-group');
    var srcIdx = parseInt(row.getAttribute('data-midx'), 10);
    var label = (row.querySelector('.rm-lab__t') || {}).textContent || 'Metric';
    var sx = e.clientX, sy = e.clientY, started = false, chip = null;
    var target = null, line = null;
    function clearDrop() { root.querySelectorAll('.rm-group__mts.is-metricdrop').forEach(function (b) { b.classList.remove('is-metricdrop'); }); }
    function begin() {
      started = true;
      _unitDrag = true; root.classList.add('is-moving'); row.classList.add('is-dragging'); clearTransient(root);
      chip = makeDragChip(label); document.body.appendChild(chip);
    }
    function mv(ev) {
      if (!started) { if (Math.abs(ev.clientX - sx) < 4 && Math.abs(ev.clientY - sy) < 4) return; begin(); }
      chip.style.left = (ev.clientX + 12) + 'px'; chip.style.top = (ev.clientY + 14) + 'px';
      if (line) { line.remove(); line = null; } clearDrop();
      // 1) 커서가 올라간 'Group'을 먼저 결정(밴드/레인 어디든) → 그 밴드를 대상으로. (밴드 사이 레인 구간에서 옆 그룹으로 튀는 것 방지)
      var grp = null;
      var under = document.elementFromPoint(ev.clientX, ev.clientY);
      if (under) grp = under.closest('.rm-group');
      var groups = [].slice.call(root.querySelectorAll('.rm-group'));
      if (!grp) {
        for (var gi = 0; gi < groups.length; gi++) { var gr = groups[gi].getBoundingClientRect(); if (ev.clientY >= gr.top && ev.clientY <= gr.bottom) { grp = groups[gi]; break; } }
        if (!grp && groups.length) grp = groups[ev.clientY < groups[0].getBoundingClientRect().top ? 0 : groups.length - 1];
      }
      if (!grp) { target = null; return; }
      var groups = [].slice.call(root.querySelectorAll('.rm-group'));
      // 분리 존 — 마지막 그룹 아래로 빼면 새 그룹으로 분리(소스 지표 2개 이상).
      if (groups.length) {
        var _lastG = groups[groups.length - 1];
        var _srcG = root.querySelector('.rm-group[data-group="' + srcGid + '"]');
        var _srcCount = _srcG ? _srcG.querySelectorAll('.rm-row--mts').length : 0;
        if (ev.clientY > _lastG.getBoundingClientRect().bottom && _srcCount >= 2) {
          line = rowLine(root, _lastG, true);
          var _t0 = chip.querySelector('.rm-dragchip__t'); if (_t0) _t0.textContent = label + '  → split into new group';
          target = { split: true }; return;
        }
      }
      var band = grp.querySelector('.rm-group__mts');
      var gid = grp.getAttribute('data-group');
      // 2) 그 밴드의 지표 행들 사이에서 삽입 위치 결정
      var brows = [].slice.call(band.querySelectorAll('.rm-row--mts'));
      var before = null;
      for (var i = 0; i < brows.length; i++) { var r = brows[i].getBoundingClientRect(); if (ev.clientY < r.top + r.height / 2) { before = brows[i]; break; } }
      band.classList.add('is-metricdrop');
      if (!brows.length) { target = { gid: gid, idx: 0 }; return; }   // 빈 밴드로 이동
      var ref, after;
      if (before) { ref = before; after = false; target = { gid: gid, idx: parseInt(before.getAttribute('data-midx'), 10) }; }
      else { ref = brows[brows.length - 1]; after = true; target = { gid: gid, idx: brows.length }; }
      line = rowLine(root, ref, after);
      var t = chip.querySelector('.rm-dragchip__t'); if (t) t.textContent = label + (gid !== srcGid ? '  → to another group' : '');
    }
    function up() {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (line) line.remove(); clearDrop(); if (chip) chip.remove(); _unitDrag = false; root.classList.remove('is-moving'); row.classList.remove('is-dragging');
      if (started) armClickSuppress();
      if (started && target) { if (target.split) commitMetricSplit(srcGid, srcIdx); else commitMetricMove(srcGid, srcIdx, target.gid, target.idx); }
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  function commitMetricMove(srcGid, srcIdx, dstGid, insertIdx) {
    var sg = RM.GROUPS.filter(function (x) { return x.id === srcGid; })[0];
    var dg = RM.GROUPS.filter(function (x) { return x.id === dstGid; })[0];
    if (!sg || !dg || !sg.metrics || !dg.metrics) return;
    if (sg === dg && (insertIdx === srcIdx || insertIdx === srcIdx + 1)) return;   // 같은 자리 → 무시
    var m = sg.metrics.splice(srcIdx, 1)[0]; if (m == null) return;
    var idx = (sg === dg && insertIdx > srcIdx) ? insertIdx - 1 : insertIdx;       // 같은 그룹 내 제거 보정
    if (idx < 0) idx = 0; if (idx > dg.metrics.length) idx = dg.metrics.length;
    dg.metrics.splice(idx, 0, m);
    // 소스 그룹이 비면(지표 0) 그 설비를 대상 그룹으로 이관 후 제거(빈 화면과 동일 규칙).
    if (sg !== dg && sg.metrics.length === 0) { dg.equips = dg.equips.concat(sg.equips); RM.GROUPS = RM.GROUPS.filter(function (g) { return g !== sg; }); }
    bumpVersion();
  }
  // 규칙 1(분리) — 지표를 마지막 그룹 아래로 빼면 새 그룹으로 분리(소스 그룹 지표 2개 이상일 때만).
  function commitMetricSplit(srcGid, srcIdx) {
    var sg = RM.GROUPS.filter(function (x) { return x.id === srcGid; })[0];
    if (!sg || sg.metrics.length < 2) return;
    var m = sg.metrics.splice(srcIdx, 1)[0]; if (m == null) return;
    RM.GROUPS.push({ id: newGid(), metrics: [m], equips: [] });
    bumpVersion();
  }

  // 더블클릭 → 우측 상세 사이드시트. 요소기술(data-parent)=tech / Equipment N-노드=equip.
  function onGanttDblClick(e) {
    if (e.target.closest('.rm-item__resize, .rm-item__dot, .rm-item-bar')) return;
    var item = e.target.closest('.rm-item'); if (!item) return;
    var kind = item.getAttribute('data-parent') ? 'tech' : 'equip';
    var titleEl = item.querySelector('.rm-item__t');
    if (_openSheet) _openSheet(kind, 'view', titleEl ? titleEl.textContent : '');
  }


  // ── 추가 모달 (월 단위) — 빈 화면과 동일한 데이터 모델·필드. 툴바 드롭다운·인라인 +·트랙 클릭에서 진입. ──
  function _yearOpts() { return RM.YEARS.map(function (y) { return { value: String(y), label: String(y) + '' }; }); }
  function _monthOpts() { var o = []; for (var i = 1; i <= 12; i++) o.push({ value: String(i), label: i + '' }); return o; }
  // 아이템(설비/요소기술) 일정은 분기 단위(start/span = 분기 인덱스). 위 월 단위 헬퍼와 분리.
  function _quarterOpts() { var o = []; for (var i = 1; i <= 4; i++) o.push({ value: String(i), label: i + 'Q' }); return o; }
  function yqToIdx(y, q) { return RM.YEARS.indexOf(parseInt(y, 10)) * 4 + (parseInt(q, 10) - 1); }
  function idxToYQ(idx) { idx = Math.max(0, Math.min(idx, RM.QN - 1)); return { y: RM.YEARS[Math.floor(idx / 4)], q: (idx % 4) + 1 }; }

  // 타겟 Product — 명칭·사양 + 시작/종료(연·월). 트랙 빈공간 클릭(preset=월) 또는 막대 클릭(edit) 진입.
  function AddTargetModal(props) {
    var ctx = props.ctx || {}, ed = ctx.edit;
    var n = useState(''), name = n[0];
    var d = useState(''), desc = d[0];
    var trd = useState(false), tried = trd[0];
    var sy = useState(String(RM.YEARS[0])), sm = useState('1');
    var ey = useState(String(RM.YEARS[0])), em = useState('12');
    useEffect(function () {
      if (!props.open) return;
      trd[1](false);
      if (ed) { var es = idxToYM(ed.start), ee = idxToYM(ed.start + ed.span - 1); n[1](ed.name); d[1](ed.desc || ''); sy[1](es.y); sm[1](es.m); ey[1](ee.y); em[1](ee.m); }
      else { var ps = (typeof ctx.preset === 'number') ? ctx.preset : 0; var pe = (typeof ctx.preset === 'number') ? Math.min(ctx.preset + 11, MN - 1) : 11; var s = idxToYM(ps), e = idxToYM(pe); n[1](''); d[1](''); sy[1](s.y); sm[1](s.m); ey[1](e.y); em[1](e.m); }
    }, [props.open, props.ctx]);
    var start = ymToIdx(sy[0], sm[0]), end = ymToIdx(ey[0], em[0]);
    var periodInvalid = end < start;
    var invalid = !name.trim() || periodInvalid;
    function submit() {
      if (invalid) { trd[1](true); return; }
      if (ed) {
        var bar = RM.PRODUCT_BARS.filter(function (x) { return x.id === ed.id; })[0];
        if (bar) {
          var prevSnap = { name: bar.name, desc: bar.desc, start: bar.start, span: bar.span };
          bar.name = name.trim(); bar.desc = desc.trim(); bar.start = start; bar.span = end - start + 1;
          props.onDone();
          if (props.onToast) props.onToast('Target product info changed', function () { Object.assign(bar, prevSnap); props.onDone(); });
        }
      }
      else { RM.PRODUCT_BARS.push({ id: 't' + Date.now(), name: name.trim(), desc: desc.trim(), start: start, span: end - start + 1 }); props.onDone(); }
      props.onClose();
    }
    function del() { RM.PRODUCT_BARS = RM.PRODUCT_BARS.filter(function (x) { return x.id !== ed.id; }); props.onDone(); props.onClose(); }
    return h(Modal, { open: props.open, onClose: props.onClose, size: 'sm', title: ed ? 'Edit target product' : 'Register target product',
      footerLeft: ed ? h(Button, { variant: 'ghost', iconLeft: 'delete', onClick: del }, 'Delete') : null,
      footer: [h(Button, { key: 'c', variant: 'ghost', onClick: props.onClose }, 'Cancel'), h(Button, { key: 's', variant: 'secondary', onClick: submit }, ed ? 'Save' : 'Register')] },
      h('div', { className: 'rm-form' },
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Name', h('span', { className: 'rm-req' }, '*')), h(Input, { value: name, onChange: n[1], placeholder: 'e.g. Product A', autoFocus: true, error: tried && !name.trim() }), tried && !name.trim() ? h('div', { className: 'rm-form-err' }, 'Enter a name.') : null),
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Spec'), h(Input, { value: desc, onChange: d[1], placeholder: 'e.g. Spec A (optional)' })),
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Start', h('span', { className: 'rm-req' }, '*')), h('div', { className: 'rm-form-row' }, h(Select, { value: sy[0], onChange: sy[1], options: _yearOpts() }), h(Select, { value: sm[0], onChange: sm[1], options: _monthOpts() }))),
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'End', h('span', { className: 'rm-req' }, '*')), h('div', { className: 'rm-form-row' }, h(Select, { value: ey[0], onChange: ey[1], options: _yearOpts() }), h(Select, { value: em[0], onChange: em[1], options: _monthOpts() })), periodInvalid ? h('div', { className: 'rm-form-err' }, 'End is earlier than start.') : null)));
  }

  // MTS 지표 — 명칭·단위(값과 분리). 목표값은 트랙 클릭으로 별도 등록.
  function AddMetricModal(props) {
    var ctx = props.ctx || {};
    var editing = !!ctx.edit;
    function findMetric() { var g = RM.GROUPS.filter(function (x) { return x.id === ctx.gid; })[0]; return g ? { g: g, m: g.metrics[ctx.midx] } : null; }
    var n = useState(''), label = n[0];
    var u = useState(''), unit = u[0];
    var trd = useState(false), tried = trd[0];
    useEffect(function () {
      if (!props.open) return;
      trd[1](false);
      if (editing) { var f = findMetric(); n[1](f && f.m ? (f.m.label || '') : ''); u[1](f && f.m ? (f.m.unit || '') : ''); }
      else { n[1](''); u[1](''); }
    }, [props.open, props.ctx]);
    var invalid = !label.trim();
    function submit() {
      if (invalid) { trd[1](true); return; }
      if (editing) { var f = findMetric(); if (f && f.m) { f.m.label = label.trim(); f.m.unit = unit.trim(); } }
      else {
        var g = ctx.gid ? (RM.GROUPS.filter(function (x) { return x.id === ctx.gid; })[0] || firstGroup()) : firstGroup();
        var idx = (typeof ctx.idx === 'number') ? Math.max(0, Math.min(ctx.idx, g.metrics.length)) : g.metrics.length;
        g.metrics.splice(idx, 0, { id: 'm' + Date.now(), label: label.trim(), unit: unit.trim(), points: [] });
      }
      props.onDone(); props.onClose();
    }
    function del() { var f = findMetric(); if (f) { f.g.metrics.splice(ctx.midx, 1); if (f.g.metrics.length === 0 && f.g.equips.length === 0) { RM.GROUPS = RM.GROUPS.filter(function (x) { return x !== f.g; }); } } props.onDone(); props.onClose(); }
    return h(Modal, { open: props.open, onClose: props.onClose, size: 'sm', title: editing ? 'Edit MTS metric' : 'Register MTS metric',
      footerLeft: editing ? h(Button, { variant: 'ghost', iconLeft: 'delete', onClick: del }, 'Delete') : null,
      footer: [h(Button, { key: 'c', variant: 'ghost', onClick: props.onClose }, 'Cancel'), h(Button, { key: 's', variant: 'secondary', onClick: submit }, editing ? 'Save' : 'Register')] },
      h('div', { className: 'rm-form' },
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Metric name', h('span', { className: 'rm-req' }, '*')), h(Input, { value: label, onChange: n[1], placeholder: 'e.g. Capacity', autoFocus: true, error: tried && !label.trim() }), tried && !label.trim() ? h('div', { className: 'rm-form-err' }, 'Enter a metric name.') : null),
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Unit'), h(Input, { value: unit, onChange: u[1], placeholder: 'e.g. µF (optional)' }))));
  }

  // 목표값 — MTS 트랙 빈공간 클릭(preset=월) 또는 포인트 클릭(edit). 연·월·값 등록/수정/삭제.
  function MtsPointModal(props) {
    var ctx = props.ctx || {}, ed = ctx.edit;
    function findMetric() { var g = RM.GROUPS.filter(function (x) { return x.id === ctx.gid; })[0]; return g ? g.metrics[ctx.midx] : null; }
    var m0 = findMetric();
    var sy = useState(String(RM.YEARS[0])), sm = useState('1');
    var v = useState(''), val = v[0];
    var trd = useState(false), tried = trd[0];
    useEffect(function () {
      if (!props.open) return;
      trd[1](false);
      var idx = ed ? ed.m : ((typeof ctx.preset === 'number') ? ctx.preset : 0);
      var ym = idxToYM(idx); sy[1](ym.y); sm[1](ym.m); v[1](ed ? String(ed.value) : '');
    }, [props.open, props.ctx]);
    var valStr = String(val).trim();
    var valErr = valStr !== '' && /[A-Za-z\uAC00-\uD7A3\u3130-\u318F]/.test(valStr);   // 숫자·특수기호 외 텍스트(영문/한글) 입력 시 에러. 특수기호는 허용.
    var invalid = !valStr || valErr;
    function submit() {
      if (invalid) { trd[1](true); return; } var m = findMetric(); if (!m) { props.onClose(); return; }
      m.points = m.points || [];
      if (ed) { var p = m.points.filter(function (x) { return x.id === ed.id; })[0]; if (p) { p.m = ymToIdx(sy[0], sm[0]); p.value = String(val).trim(); } }
      else { m.points.push({ id: 'p' + Date.now(), m: ymToIdx(sy[0], sm[0]), value: String(val).trim() }); }
      props.onDone(); props.onClose();
    }
    function del() { var m = findMetric(); if (m && m.points) { m.points = m.points.filter(function (x) { return x.id !== ed.id; }); } props.onDone(); props.onClose(); }
    var ctxLabel = m0 ? (m0.label + (m0.unit ? ' (' + m0.unit + ')' : '')) : '';
    return h(Modal, { open: props.open, onClose: props.onClose, size: 'sm', title: ed ? 'Edit target value' : 'Add target value',
      footerLeft: ed ? h(Button, { variant: 'ghost', iconLeft: 'delete', onClick: del }, 'Delete') : null,
      footer: [h(Button, { key: 'c', variant: 'ghost', onClick: props.onClose }, 'Cancel'), h(Button, { key: 's', variant: 'secondary', onClick: submit }, ed ? 'Save' : 'Add')] },
      h('div', { className: 'rm-form' },
        ctxLabel ? h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Metric'), h(Input, { value: ctxLabel, readOnly: true })) : null,
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Timing', h('span', { className: 'rm-req' }, '*')), h('div', { className: 'rm-form-row' }, h(Select, { value: sy[0], onChange: sy[1], options: _yearOpts() }), h(Select, { value: sm[0], onChange: sm[1], options: _monthOpts() }))),
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Target value', h('span', { className: 'rm-req' }, '*')), h(Input, { value: val, onChange: v[1], placeholder: 'e.g. 0.22' + (m0 && m0.unit ? m0.unit : ''), autoFocus: true, error: valErr || (tried && !valStr) }), valErr ? h('div', { className: 'rm-form-err' }, 'Enter a number (symbols allowed).') : (tried && !valStr ? h('div', { className: 'rm-form-err' }, 'Enter a target value.') : null))));
  }

  // Equipment — 기준정보(Equipment 타입)에서 선택해 좌측열에 새 Equipment 레인을 만든다. 이미 추가된 타입은 비활성(이중 추가 방지).
  function AddEquipModal(props) {
    var ctx = props.ctx || {};
    var s = useState(''), sel = s[0];
    var trd = useState(false), tried = trd[0];
    useEffect(function () { if (!props.open) return; s[1](''); trd[1](false); }, [props.open]);
    var g = ctx.gid ? (RM.GROUPS.filter(function (x) { return x.id === ctx.gid; })[0] || firstGroup()) : firstGroup();
    // 이중 추가 방지 — 현재 그룹뿐 아니라 로드맵 전체(모든 MTS 그룹)에서 이미 쓰인 설비를 비활성화.
    var used = []; RM.GROUPS.forEach(function (x) { x.equips.forEach(function (e) { used.push(e.label); }); });
    var opts = EQUIP_TYPES.map(function (name) { return { value: name, label: name, disabled: used.indexOf(name) !== -1 }; });
    var invalid = sel === '';
    function submit() {
      if (invalid) { trd[1](true); return; }
      var idx = (typeof ctx.idx === 'number') ? Math.max(0, Math.min(ctx.idx, g.equips.length)) : g.equips.length;
      g.equips.splice(idx, 0, { id: 'eq' + Date.now(), label: sel, sub: '', items: [] });
      props.onDone(); props.onClose();
    }
    return h(Modal, { open: props.open, onClose: props.onClose, size: 'sm', title: 'Add equipment',
      footer: [h(Button, { key: 'c', variant: 'ghost', onClick: props.onClose }, 'Cancel'), h(Button, { key: 's', variant: 'secondary', onClick: submit }, 'Add')] },
      h('div', { className: 'rm-form' },
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Equipment', h('span', { className: 'rm-req' }, '*')), h(Select, { value: sel, onChange: s[1], options: opts, placeholder: 'Select equipment' }), tried && sel === '' ? h('div', { className: 'rm-form-err' }, 'Select equipment.') : null)));
  }

  // Equipment 차수(N+n) — 트랙 상단(Equipment 존) 빈공간 클릭으로 진입. 소속 설비=컨텍스트, N+ 번호=시작 순 자동. 일정만 입력(연·월).
  //  · 푸터 3버튼 = 취소 / 상세 내용 입력(생성 후 상세 시트로) / 등록(생성 후 머무름 → 연속 생성).
  function AddEquipNodeModal(props) {
    var ctx = props.ctx || {};
    var eq = ctx.eqId ? findEq(ctx.eqId) : null;
    var sy = useState(String(RM.YEARS[0])), sm = useState('1');
    var ey = useState(String(RM.YEARS[0])), em = useState('12');
    useEffect(function () {
      if (!props.open) return;
      var ps = (typeof ctx.preset === 'number') ? ctx.preset : 0, pe = Math.min(ps + 11, MN - 1);
      var a = idxToYM(ps), b = idxToYM(pe);
      sy[1](a.y); sm[1](a.m); ey[1](b.y); em[1](b.m);
    }, [props.open, props.ctx]);
    var startM = ymToIdx(sy[0], sm[0]), endM = ymToIdx(ey[0], em[0]);
    var periodInvalid = endM < startM;
    var invalid = !eq || periodInvalid;
    function create() {
      if (invalid) return null;
      var key = 'eqn' + Date.now();
      eq.items.push({ key: key, kind: 'equip', start: startM / 3, span: (endM - startM + 1) / 3, lane: 0, type: 'new', status: 'draft', title: '', s: '' });
      return { eq: eq, key: key };
    }
    function submit(detail) {
      var r = create(); if (!r) return;
      props.onDone(); props.onClose();
      if (detail && _openSheet) _openSheet('equip', 'edit', eq.label);
    }
    return h(Modal, { open: props.open, onClose: props.onClose, size: 'sm', title: 'Add equipment cycle',
      footerLeft: h(Button, { variant: 'tertiary', onClick: function () { submit(true); } }, 'Enter details'),
      footer: [
        h(Button, { key: 'c', variant: 'ghost', onClick: props.onClose }, 'Cancel'),
        h(Button, { key: 's', variant: 'secondary', onClick: function () { submit(false); } }, 'Add')
      ] },
      h('div', { className: 'rm-form' },
        eq ? h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Equipment'), h(Input, { value: eq.label, readOnly: true })) : null,
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Start', h('span', { className: 'rm-req' }, '*')), h('div', { className: 'rm-form-row' }, h(Select, { value: sy[0], onChange: sy[1], options: _yearOpts() }), h(Select, { value: sm[0], onChange: sm[1], options: _monthOpts() }))),
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'End', h('span', { className: 'rm-req' }, '*')), h('div', { className: 'rm-form-row' }, h(Select, { value: ey[0], onChange: ey[1], options: _yearOpts() }), h(Select, { value: em[0], onChange: em[1], options: _monthOpts() })), periodInvalid ? h('div', { className: 'rm-form-err' }, 'End is earlier than start.') : null)));
  }

  // 요소기술 — 제목 + 일정(연·월). 소속 설비는 트랙(요소기술 존) 클릭 시 컨텍스트로 확정(읽기 전용).
  //  · kind:'tech'로 즉시 요소기술 존에 배치(연결선은 나중에). 푸터 3버튼은 Equipment 차수와 동일 문법.
  function AddTechModal(props) {
    var ctx = props.ctx || {};
    var eq = ctx.eqId ? findEq(ctx.eqId) : null;
    var t = useState(''), title = t[0];
    var trd = useState(false), tried = trd[0];
    var sy = useState(String(RM.YEARS[0])), sm = useState('1');
    var ey = useState(String(RM.YEARS[0])), em = useState('6');
    useEffect(function () {
      if (!props.open) return;
      t[1](''); trd[1](false);
      var ps = (typeof ctx.preset === 'number') ? ctx.preset : 0, pe = Math.min(ps + 5, MN - 1);
      var a = idxToYM(ps), b = idxToYM(pe);
      sy[1](a.y); sm[1](a.m); ey[1](b.y); em[1](b.m);
    }, [props.open, props.ctx]);
    var startM = ymToIdx(sy[0], sm[0]), endM = ymToIdx(ey[0], em[0]);
    var periodInvalid = endM < startM;
    var titleMissing = !title.trim();
    var invalid = titleMissing || !eq || periodInvalid;
    function create() {
      if (invalid) return null;
      var key = 'tech' + Date.now();
      eq.items.push({ key: key, kind: 'tech', start: startM / 3, span: (endM - startM + 1) / 3, lane: 1, type: 'new', status: 'draft', title: title.trim(), s: '' });
      return { eq: eq, key: key };
    }
    function submit(detail) {
      if (invalid) { trd[1](true); return; }
      var r = create(); if (!r) return;
      props.onDone(); props.onClose();
      if (detail && _openSheet) _openSheet('tech', 'edit', title.trim());
    }
    return h(Modal, { open: props.open, onClose: props.onClose, size: 'sm', title: 'Add element technology',
      footerLeft: h(Button, { variant: 'tertiary', onClick: function () { submit(true); } }, 'Enter details'),
      footer: [
        h(Button, { key: 'c', variant: 'ghost', onClick: props.onClose }, 'Cancel'),
        h(Button, { key: 's', variant: 'secondary', onClick: function () { submit(false); } }, 'Add')
      ] },
      h('div', { className: 'rm-form' },
        eq ? h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Parent equipment'), h(Input, { value: eq.label, readOnly: true })) : null,
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Title', h('span', { className: 'rm-req' }, '*')), h(Input, { value: title, onChange: t[1], placeholder: 'e.g. Auxiliary transfer system design', autoFocus: true, error: tried && titleMissing }), tried && titleMissing ? h('div', { className: 'rm-form-err' }, 'Enter a title.') : null),
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'Start', h('span', { className: 'rm-req' }, '*')), h('div', { className: 'rm-form-row' }, h(Select, { value: sy[0], onChange: sy[1], options: _yearOpts() }), h(Select, { value: sm[0], onChange: sm[1], options: _monthOpts() }))),
        h('div', { className: 'rm-fld' }, h('label', { className: 'rm-fl' }, 'End', h('span', { className: 'rm-req' }, '*')), h('div', { className: 'rm-form-row' }, h(Select, { value: ey[0], onChange: ey[1], options: _yearOpts() }), h(Select, { value: em[0], onChange: em[1], options: _monthOpts() })), periodInvalid ? h('div', { className: 'rm-form-err' }, 'End is earlier than start.') : null)));
  }

  function TimelineView(props) {
    var et = useState('all'), eqFilter = et[0], setEqFilter = et[1];
    var ALL_EQUIPS = []; RM.GROUPS.forEach(function (g) { g.equips.forEach(function (eq) { ALL_EQUIPS.push({ id: eq.id, label: eq.label }); }); });
    var ftc = useState(''), fType = ftc[0], setFType = ftc[1];
    var fts = useState(''), fStatus = fts[0], setFStatus = fts[1];
    function tlChipGroupFlat(title, val, setVal, opts) {
      return h('div', { className: 'rm-pop__sec rm-pop__sec--flat' },
        h('div', { className: 'rm-pop__h' }, title),
        h('div', { className: 'rm-pop__opts' }, opts.map(function (o) {
          return h(Chip, { key: o, selected: val === o, onClick: function () { setVal(val === o ? '' : o); } }, o);
        })));
    }
    var s_rmtoast = useState(null), rmToast = s_rmtoast[0], setRmToast = s_rmtoast[1];
    var rmToastRef = useRef(null);
    var rmStartRef = useRef(0), rmRemainRef = useRef(0);
    var pz = useState(false), rmPaused = pz[0], setRmPaused = pz[1];
    function showRmToast(msg, onUndo, tone) {
      setRmToast({ msg: msg, onUndo: onUndo, tone: tone || 'neutral', id: Date.now() });
      setRmPaused(false); clearTimeout(rmToastRef.current);
      rmRemainRef.current = 10000; rmStartRef.current = Date.now();
      rmToastRef.current = setTimeout(function () { setRmToast(null); }, 10000);
    }
    function pauseRmToast() {
      if (rmPaused) return;
      clearTimeout(rmToastRef.current);
      rmRemainRef.current = Math.max(0, rmRemainRef.current - (Date.now() - rmStartRef.current));
      setRmPaused(true);
    }
    function resumeRmToast() {
      if (!rmPaused) return;
      rmStartRef.current = Date.now();
      rmToastRef.current = setTimeout(function () { setRmToast(null); }, rmRemainRef.current);
      setRmPaused(false);
    }
    _rmToastHook = showRmToast;
    var t1 = useState(true), t2 = useState(true), t3 = useState(false);
    var qq = useState(''), q = qq[0], setQ = qq[1];
    var fo = useState(false), filtOpen = fo[0], setFiltOpen = fo[1];
    var vo = useState(false), viewOpen = vo[0], setViewOpen = vo[1];
    var dz = useState('compact'), density = dz[0], setDensity = dz[1];
    var lg = useState(false), legend = lg[0], setLegend = lg[1];
    var sk = useState(null), selKey = sk[0], setSel = sk[1];
    var vv = useState(0), version = vv[0], setVersion = vv[1];
    var mm = useState(canWrite() ? 'edit' : 'view'), mode = mm[0], setMode = mm[1];   // 작성 역할=편집 기본 · 조회 전용 역할=조회 고정(하단 액션바 없음)
    _mode = mode;
    function switchMode(next) { if (next === 'edit' && !canWrite()) return; if (next === 'view') setSelectedKey(null); setMode(next); }
    // 선택/이동 변경을 이벤트 레이어(명령형)에서 재렌더로 연결
    _setSelected = setSel;
    _bumpVersion = function () { setVersion(function (v) { return v + 1; }); };
    var ad = useState({ open: false, kind: null, ctx: null }), add = ad[0], setAdd = ad[1];
    _openAdd = function (kind, ctx) { setAdd({ open: true, kind: kind, ctx: ctx || null }); };
    function closeAdd() { setAdd({ open: false, kind: null, ctx: null }); }
    useEffect(function () {
      var root = document.querySelector('.rm-gantt'); if (!root) return;
      applyStored(root);
      var setHeadVar = function () { var hd = root.querySelector('.rm-head'); if (hd) root.style.setProperty('--rm-head-h', hd.offsetHeight + 'px'); };
      setHeadVar();
      var raf = requestAnimationFrame(function () { setHeadVar(); drawAll(root); });
      var tA = setTimeout(function () { setHeadVar(); drawAll(root); }, 160);
      var tB = setTimeout(function () { setHeadVar(); drawAll(root); }, 480);
      var onLeave = function () { clearTransient(root); };
      var onResize = function () { setHeadVar(); drawAll(root); };
      // 밴드가 sticky라 세로 스크롤 시 설비→MTS 선이 어긋난다 → 스크롤마다 그룹 오버레이만 rAF로 재드로우.
      var scroller = root.closest('.rm-scroll');
      var onScroll = function () { if (onScroll._raf) return; onScroll._raf = requestAnimationFrame(function () { onScroll._raf = 0; [].slice.call(root.querySelectorAll('.rm-group')).forEach(drawGroupWires); }); };
      if (scroller) scroller.addEventListener('scroll', onScroll, { passive: true });
      root.addEventListener('mousemove', onGanttMove);
      root.addEventListener('mouseleave', onLeave);
      root.addEventListener('pointerdown', onGanttDown);
      root.addEventListener('click', onGanttClick);
      root.addEventListener('dblclick', onGanttDblClick);
      window.addEventListener('resize', onResize);
      var ro = null;
      if (window.ResizeObserver) { ro = new ResizeObserver(onResize); ro.observe(root); }
      return function () {
        cancelAnimationFrame(raf); clearTimeout(tA); clearTimeout(tB);
        root.removeEventListener('mousemove', onGanttMove);
        root.removeEventListener('mouseleave', onLeave);
        root.removeEventListener('pointerdown', onGanttDown);
        root.removeEventListener('click', onGanttClick);
        root.removeEventListener('dblclick', onGanttDblClick);
        window.removeEventListener('resize', onResize);
        if (scroller) scroller.removeEventListener('scroll', onScroll);
        if (ro) ro.disconnect();
      };
    }, [density, version, mode]);
    // 작성 수치 집계 (현재 데이터 기준)
    var counts = { 'new': 0, 'modify': 0, 'delete': 0, 'draft': 0, 'reg': 0 };
    RM.GROUPS.forEach(function (g) { g.equips.forEach(function (eq) { eq.items.forEach(function (it) { if (it.type && counts[it.type] != null) counts[it.type]++; if (it.status && counts[it.status] != null) counts[it.status]++; }); }); });
    var chips = [];
    if (eqFilter !== 'all') chips.push({ k: 'eq', label: 'Equipment: ' + ((ALL_EQUIPS.filter(function (e) { return e.id === eqFilter; })[0] || {}).label || eqFilter), clear: function () { setEqFilter('all'); } });
    if (fType) chips.push({ k: 'type', label: 'Change type: ' + fType, clear: function () { setFType(''); } });
    if (fStatus) chips.push({ k: 'stat', label: 'Status: ' + fStatus, clear: function () { setFStatus(''); } });
    if (t3[0]) chips.push({ k: 'del', label: 'Include deleted items', clear: function () { t3[1](false); } });
    var activeCount = chips.length;
    return h('div', { className: 'rm-tl' },
      h('div', { className: 'rm-util' },
        h('div', { className: 'rm-util__left' },
          TabSeg(props.tab, props.setTab),
          h('div', { className: 'rm-util__search' }, h(Input, { value: q, onChange: setQ, icon: 'search', placeholder: 'Search equipment · element tech' })),
          h('div', { className: 'rm-pop-wrap' },
            h(Button, { variant: 'tertiary', iconLeft: 'filter', selected: filtOpen, onClick: function () { setFiltOpen(!filtOpen); } },
              'Filter', activeCount ? h('span', { className: 'nbdg', style: { marginLeft: 6 } }, activeCount) : null),
            filtOpen ? h('div', { className: 'rm-pop rm-pop--left' },
              h('div', { className: 'rm-pop__sec rm-pop__sec--flat' },
                h('div', { className: 'rm-pop__h' }, 'Equipment'),
                h('div', { className: 'rm-pop__opts' },
                  ALL_EQUIPS.map(function (eq) {
                    return h(Chip, { key: eq.id, selected: eqFilter === eq.id, onClick: function () { setEqFilter(eqFilter === eq.id ? 'all' : eq.id); } }, eq.label);
                  }))),
              tlChipGroupFlat('Change type', fType, setFType, ['New', 'Modified', 'Deleted', 'Existing']),
              tlChipGroupFlat('Status', fStatus, setFStatus, ['Registered', 'Draft']),
              h('div', { className: 'rm-pop__sec rm-pop__sec--divtop' },
                h('div', { className: 'rm-pop__row' }, h('span', { className: 'font-label-md' }, 'Include deleted items'), h(Toggle, { on: t3[0], onChange: t3[1] })),
                h('div', { className: 'rm-pop__row' }, h('span', { className: 'font-label-md' }, 'Show element tech'), h(Toggle, { on: t2[0], onChange: t2[1] }))),
              h('div', { className: 'rm-pop__foot' },
                h(Button, { variant: 'ghost', size: 'sm', iconLeft: 'refresh', onClick: function () { setEqFilter('all'); setFType(''); setFStatus(''); t3[1](false); } }, 'Reset'),
                h(Button, { variant: 'secondary', size: 'sm', onClick: function () { setFiltOpen(false); } }, 'Apply'))) : null),
          chips.length ? h('div', { className: 'rm-chips' }, chips.map(function (c) {
            return h(Chip, { key: c.k, type: 'removable', onRemove: c.clear }, c.label);
          })) : null),
        h('div', { className: 'rm-util__right' },
          h('div', { className: 'rm-legend-anchor' },
            h(Tooltip, { label: 'Legend · Help', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'status-information', 'aria-label': 'Legend · Help', selected: legend, onClick: function () { setLegend(function (v) { return !v; }); } })),
            legend ? h('div', { className: 'rm-legend', role: 'group', 'aria-label': 'Legend' },
              h('div', { className: 'rm-legend__group' },
                h('span', { className: 'rm-legend__h' }, 'Change type · completion'),
                h('div', { className: 'rm-legend__grid' },
                  h('span', { className: 'rm-legend__card is-t-new' }), h('div', { className: 'rm-legend__t' }, h('b', null, '신규'), h('span', { className: 'rm-legend__m' }, 'Change type · green')),
                  h('span', { className: 'rm-legend__card is-t-modify' }), h('div', { className: 'rm-legend__t' }, h('b', null, '수정'), h('span', { className: 'rm-legend__m' }, 'Change type · orange')),
                  h('span', { className: 'rm-legend__card is-t-delete' }), h('div', { className: 'rm-legend__t' }, h('b', null, '삭제'), h('span', { className: 'rm-legend__m' }, 'Change type · red (strikethrough)')),
                  h('span', { className: 'rm-legend__card' }), h('div', { className: 'rm-legend__t' }, h('b', null, 'Existing'), h('span', { className: 'rm-legend__m' }, 'No change')),
                  h('span', { className: 'rm-legend__card is-confirmed' }), h('div', { className: 'rm-legend__t' }, h('b', null, 'Confirmed'), h('span', { className: 'rm-legend__m' }, 'Completed · shown in gray')))),
              h('div', { className: 'rm-legend__group' },
                h('span', { className: 'rm-legend__h' }, 'Progress status'),
                h('div', { className: 'rm-legend__row' },
                  h('span', { className: 'rm-item__st is-draft' }, ic('edit', 12), h('span', { className: 'rm-item__stl' }, '작성 중')),
                  h('span', { className: 'rm-item__st is-reg' }, ic('check-circle', 12), h('span', { className: 'rm-item__stl' }, '등록')))),
              h('div', { className: 'rm-legend__group' },
                h('span', { className: 'rm-legend__h' }, 'Connection'),
                h('div', { className: 'rm-legend__flow' }, h('span', { className: 'rm-legend__line' }), 'Element tech → equipment applied flow'))) : null),
          h(Tooltip, { label: 'Manually updated', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'refresh', 'aria-label': 'Manually updated', onClick: function () { bumpVersion(); } })),
          h(Tooltip, { label: 'Fullscreen', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'fullscreen-enter', 'aria-label': 'Fullscreen' })),
          h(Tooltip, { label: 'Export', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'download', 'aria-label': 'Export' })),
          mode === 'edit' ? h(Menu, { align: 'end', width: 200, items: [
            { label: 'Target product', onSelect: function () { openAdd('target'); } },
            { label: 'MTS metric', onSelect: function () { var g = firstGroup(); openAdd('metric', { gid: g.id, idx: g.metrics.length }); } },
            { label: 'Equipment', onSelect: function () { var g = firstGroup(); openAdd('equip', { gid: g.id, idx: g.equips.length }); } },
            { label: 'Item (equipment · element tech)', onSelect: function () { if (_openSheet) _openSheet('equip', 'create', ''); } }
          ], trigger: h(Button, { variant: 'secondary', iconLeft: 'add', iconRight: 'chevron-down' }, 'Add') }) : null,
          mode !== 'edit' && canWrite() ? h(Button, { variant: 'secondary', iconLeft: 'edit', onClick: function () { switchMode('edit'); } }, 'Edit') : null)),
      h('div', { className: 'rm-scroll' },
        h('div', { className: 'rm-gantt', 'data-density': density, 'data-mode': mode },
          h(YearHeader, null),
          RM.GROUPS.map(function (g, i) { return MTSGroup(g, i); }))),
      mode === 'edit' ? h('div', { className: 'actionbar is-bleed is-emphasis rm-actionbar' },
        h('div', { className: 'actionbar__inner' },
          h('div', { className: 'actionbar__lead rm-actionbar__state' },
            h('svg', { className: 'i16' }, h('use', { href: '#i-edit' })),
            h('span', { className: 'actionbar__lbl' }, 'Edit mode'),
            h('span', { className: 'actionbar__div' }),
            h('span', { className: 'rm-actionbar__dday', title: 'Until authoring deadline' }, 'Authoring period: D-12')),
          h('div', { className: 'rm-actionbar__counts' },
            h(Badge, { variant: 'ghost', tone: 'neutral', className: 'is-emphasis' }, 'Draft ', counts['draft']),
            h(Badge, { variant: 'ghost', tone: 'primary', className: 'is-emphasis' }, 'Registered ', counts['reg']),
            h('span', { className: 'actionbar__div' }),
            h(Badge, { variant: 'ghost', tone: 'success', className: 'is-emphasis' }, 'New ', counts['new']),
            h(Badge, { variant: 'ghost', tone: 'warning', className: 'is-emphasis' }, 'Modified ', counts['modify']),
            h(Badge, { variant: 'ghost', tone: 'danger', className: 'is-emphasis' }, 'Deleted ', counts['delete'])),
          h('div', { className: 'actionbar__actions' },
            h(Button, { variant: 'tertiary', onClick: function () { switchMode('view'); } }, 'Switch to view mode')))) : null,
      h(AddTargetModal, { open: add.open && add.kind === 'target', ctx: add.ctx, onClose: closeAdd, onDone: bumpVersion, onToast: showRmToast }),
      h(AddMetricModal, { open: add.open && add.kind === 'metric', ctx: add.ctx, onClose: closeAdd, onDone: bumpVersion }),
      h(AddEquipModal, { open: add.open && add.kind === 'equip', ctx: add.ctx, onClose: closeAdd, onDone: bumpVersion }),
      h(AddEquipNodeModal, { open: add.open && add.kind === 'equipNode', ctx: add.ctx, onClose: closeAdd, onDone: bumpVersion }),
      h(AddTechModal, { open: add.open && add.kind === 'tech', ctx: add.ctx, onClose: closeAdd, onDone: bumpVersion }),
      h(MtsPointModal, { open: add.open && add.kind === 'mtsPoint', ctx: add.ctx, onClose: closeAdd, onDone: bumpVersion }),
      (filtOpen || viewOpen) ? h('div', { className: 'rm-scrim', onClick: function () { setFiltOpen(false); setViewOpen(false); } }) : null,
      rmToast ? h('div', { className: 'toast toast-bottom-left is-in is-' + rmToast.tone + (rmPaused ? ' is-paused' : ''), key: rmToast.id, onMouseEnter: pauseRmToast, onMouseLeave: resumeRmToast },
        h('svg', { className: 'toast-icon i16', 'aria-hidden': 'true' }, h('use', { href: '#i-' + (rmToast.tone === 'success' ? 'status-success' : rmToast.tone === 'danger' ? 'status-error' : rmToast.tone === 'warning' ? 'status-warning' : 'status-information') })),
        h('div', { className: 'toast-body' },
          h('span', { className: 'toast-msg' }, rmToast.msg),
          rmToast.onUndo ? h(Button, { variant: 'ghost', size: 'sm', onClick: function () { rmToast.onUndo(); setRmToast(null); } }, 'Undo') : null),
        h(Button, { variant: 'ghost', size: 'sm', iconOnly: 'cross', 'aria-label': 'Close', onClick: function () { setRmToast(null); } }),
        h('div', { className: 'toast-progress' })) : null);
  }

  function tblLegendPanel() {
    return h('div', { className: 'rm-legend', role: 'group', 'aria-label': 'Legend' },
      h('div', { className: 'rm-legend__group' },
        h('span', { className: 'rm-legend__h' }, 'Change type · completion'),
        h('div', { className: 'rm-legend__grid' },
          h('span', { className: 'rm-legend__card is-t-new' }),
          h('div', { className: 'rm-legend__t' }, h('b', null, '신규'), h('span', { className: 'rm-legend__m' }, 'Change type · green')),
          h('span', { className: 'rm-legend__card is-t-modify' }),
          h('div', { className: 'rm-legend__t' }, h('b', null, '수정'), h('span', { className: 'rm-legend__m' }, 'Change type · orange')),
          h('span', { className: 'rm-legend__card is-t-delete' }),
          h('div', { className: 'rm-legend__t' }, h('b', null, '삭제'), h('span', { className: 'rm-legend__m' }, 'Change type · red (strikethrough)')),
          h('span', { className: 'rm-legend__card' }),
          h('div', { className: 'rm-legend__t' }, h('b', null, 'Existing'), h('span', { className: 'rm-legend__m' }, 'No change'))
        )
      )
    );
  }
  // ━━━ 테이블 뷰 ━━━
  function tblBadgeChange(c) { return c ? changeBadge(c) : h(Badge, { tone: 'neutral' }, 'Existing'); }
  function TableView(props) {
    var f1 = useState(''), f2 = useState(''), f3 = useState('');
    var tg = useState(true);
    var di = useState(false);
    var qq = useState(''), q = qq[0], setQ = qq[1];
    var fo = useState(false), filtOpen = fo[0], setFiltOpen = fo[1];
    var vo = useState(false), viewOpen = vo[0], setViewOpen = vo[1];
    var cols = [
      { key: 'title', header: '제목', width: 300, sortable: true, sticky: true, render: function (r) {
        return h('span', { className: 'rm-cell-title' + (r.sub ? ' is-sub' : '') }, r.title); } },
      { key: 'equip', header: 'Equipment', width: 130, sortable: true, sticky: true, stickyEdge: true, className: 'rm-equip-sticky', render: function (r) { return r.equip; } },
      { key: 'status', header: 'Status', width: 110, sortable: true, render: function (r) { return statusBadge(r.status) || '-'; } },
      { key: 'change', header: 'Change type', width: 110, sortable: true, render: function (r) { return tblBadgeChange(r.change); } },
      { key: 'kind', header: 'Category', width: 96, sortable: true, render: function (r) { return r.kind; } },
      { key: 'product', header: 'Product', width: 90, sortable: true, render: function (r) { return r.product; } },
      { key: 'proc', header: 'Process', width: 110, sortable: true, render: function (r) { return r.proc; } },
      { key: 'author', header: 'Author', width: 150, sortable: true, render: function (r) { return r.team ? (r.author + ' / ' + r.team) : r.author; } },
      { key: 'at', header: 'Last changed', width: 160, sortable: true, render: function (r) { return h('span', { style: { color: 'var(--text-gray-subtle)', fontVariantNumeric: 'tabular-nums' } }, r.at); } }
    ];
    var chips = [];
    if (f1[0]) chips.push({ k: 'change', label: 'Change type: ' + f1[0], clear: function () { f1[1](''); } });
    if (f2[0]) chips.push({ k: 'kind', label: 'Category: ' + f2[0], clear: function () { f2[1](''); } });
    if (f3[0]) chips.push({ k: 'status', label: 'Status: ' + f3[0], clear: function () { f3[1](''); } });
    if (di[0]) chips.push({ k: 'del', label: 'Include deleted items', clear: function () { di[1](false); } });
    var activeCount = chips.length;
    function clearAll() { f1[1](''); f2[1](''); f3[1](''); di[1](false); }
    function chipGroup(title, getset, opts) {
      return h('div', { className: 'rm-pop__sec' },
        h('div', { className: 'rm-pop__h' }, title),
        h('div', { className: 'rm-pop__opts' }, opts.map(function (o) {
          return h(Chip, { key: o, selected: getset[0] === o, onClick: function () { getset[1](getset[0] === o ? '' : o); } }, o);
        })));
    }
    return h('div', null,
      h('div', { className: 'rm-util' },
        h('div', { className: 'rm-util__left' },
          TabSeg(props.tab, props.setTab),
          h('div', { className: 'rm-util__search' }, h(Input, { value: q, onChange: setQ, icon: 'search', placeholder: 'Search title · equipment · author' })),
          h('div', { className: 'rm-pop-wrap' },
            h(Button, { variant: 'tertiary', iconLeft: 'filter', selected: filtOpen, onClick: function () { setFiltOpen(!filtOpen); setViewOpen(false); } },
              'Filter', activeCount ? h('span', { className: 'nbdg', style: { marginLeft: 6 } }, activeCount) : null),
            filtOpen ? h('div', { className: 'rm-pop rm-pop--left' },
              chipGroup('Change type', f1, ['New', 'Modified', 'Deleted', 'Existing']),
              chipGroup('Category', f2, ['Equipment', 'Element tech']),
              chipGroup('Status', f3, ['Registered', 'Draft']),
              h('div', { className: 'rm-pop__sec' },
                h('div', { className: 'rm-pop__row' }, h('span', { className: 'font-label-md' }, 'Include deleted items'), h(Toggle, { on: di[0], onChange: di[1] }))),
              h('div', { className: 'rm-pop__sec' },
                h('div', { className: 'rm-pop__h' }, 'Display'),
                h('div', { className: 'rm-pop__row' }, h('span', { className: 'font-label-md' }, 'Group element tech by equipment'), h(Toggle, { on: tg[0], onChange: tg[1] }))),
              h('div', { className: 'rm-pop__foot' },
                h(Button, { variant: 'ghost', size: 'sm', iconLeft: 'refresh', onClick: clearAll }, 'Reset'),
                h(Button, { variant: 'primary', size: 'sm', onClick: function () { setFiltOpen(false); } }, 'Apply'))) : null),
          chips.length ? h('div', { className: 'rm-chips' }, chips.map(function (c) {
            return h(Chip, { key: c.k, type: 'removable', onRemove: c.clear }, c.label);
          })) : null),
        h('div', { className: 'rm-util__right' },
          h('div', { className: 'rm-legend-anchor' },
            h(Tooltip, { label: 'Legend · Help', position: 'bottom' },
              h(Button, { variant: 'ghost', iconOnly: 'status-information', 'aria-label': 'Legend · Help', selected: viewOpen, onClick: function () { setViewOpen(!viewOpen); setFiltOpen(false); } })
            ),
            viewOpen ? tblLegendPanel() : null
          ),
          h(Tooltip, { label: 'Manually updated', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'refresh', 'aria-label': 'Manually updated', onClick: function () { bumpVersion(); } })),
          h(Tooltip, { label: 'Fullscreen', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'fullscreen-enter', 'aria-label': 'Fullscreen', disabled: true })),
          h(Tooltip, { label: 'Export', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'download', 'aria-label': 'Export' })),
          h(Menu, { align: 'end', width: 200, items: [
            { label: 'Target product', disabled: true },
            { label: 'MTS metric', disabled: true },
            { label: 'Equipment', disabled: true },
            { label: 'Item (equipment · element tech)', onSelect: function () { if (_openSheet) _openSheet('equip', 'create', ''); } }
          ], trigger: h(Button, { variant: 'secondary', iconLeft: 'add', iconRight: 'chevron-down' }, 'Add') }))),
      h('div', { className: 'rm-tbl-wrap' },
        h(DataTable, { columns: cols, rows: RM.TABLE, rowKey: function (r, i) { return i; },
          onRowClick: function (r) { _openSheet && _openSheet(r.kind === 'Element tech' ? 'tech' : 'equip', 'view', r.title); } })),
      (filtOpen || viewOpen) ? h('div', { className: 'rm-scrim', onClick: function () { setFiltOpen(false); setViewOpen(false); } }) : null);
  }

  // ── 화면 본문 ──
  // Process 목록 — 내 담당(권한 보유) + 그 외 전체. 데모용. 헤더 타이틀을 스위처 트리거로 사용(#23).
  var MY_PROCS = ['Process A-3', 'Process A-4', 'Process A-5'];
  var OTHER_PROCS = ['Process A-1', 'Process A-2', 'Process A-6', 'Process A-7', 'Process A-8', 'Process A-9', 'Process A-10', 'Process A-11', 'Process A-12', 'Process A-13', 'Process A-14', 'Process A-15'];
  function procNum(name) { return parseInt(String(name).replace(/[^0-9]/g, ''), 10) || 0; }
  var ALL_PROCS_SEQ = MY_PROCS.concat(OTHER_PROCS).sort(function (a, b) { return procNum(a) - procNum(b); });
  function Content(props) {
    var tv = useState('timeline'), tab = tv[0], setTab = tv[1];
    // 과거 차수 조회 — 라벨은 [Product · 차수] 구분명(말머리). 실제 차수 데이터(ELMCycles.BASE)에서
    //  해당 Product 것만 뽑아 단일 출처로 구성. (데모: 선택만 반영, 실연동 시 차수별 로드맵 스냅샷 로드)
    var _C = window.ELMCycles || {};
    var _prod = props.product || 'Product A';
    var _mine = (_C.BASE || []).filter(function (c) { return c.product === _prod; });
    var CYCLES = _mine.map(function (c) {
      return { value: _prod + '-' + c.no, label: '[' + _prod + ' · ' + c.no + '] ' + c.name };
    });
    var _cur = _mine.filter(function (c) { return c.stage === 'In progress'; })[0]
      || _mine.filter(function (c) { return c.stage !== 'Planned'; })[0]
      || _mine[0];
    var cy = useState(_cur ? _prod + '-' + _cur.no : (CYCLES[0] && CYCLES[0].value)), cyc = cy[0], setCyc = cy[1];
    // 간사(전체 권한)는 개요(전체 Process 조망)로 진입 — 일반·작성자는 기존과 동일하게 담당 공정으로.
    var pp = useState(isClerk() ? 'Overview' : (readProc() || 'Process A-3')), proc = pp[0], setProc = pp[1];
    function procItem(name) { return { label: name, active: name === proc, onSelect: function () { setProc(name); } }; }
    var procItems = isClerk()
      ? [{ label: 'Overview', active: proc === 'Overview', onSelect: function () { setProc('Overview'); } }, { separator: true }]
          .concat(ALL_PROCS_SEQ.map(procItem))
      : [{ groupLabel: 'My processes' }]
          .concat(MY_PROCS.map(procItem))
          .concat([{ separator: true }, { groupLabel: 'Unassigned processes' }])
          .concat(OTHER_PROCS.map(procItem));
    return h('div', { className: 'rm-view' },
      h('div', { className: 'rm-title' },
        h(Menu, { align: 'start', width: 240, items: procItems,
          trigger: h('button', { className: 'rm-proc-trigger', 'aria-label': 'Select process' },
            h('span', { className: 'rm-title__lead font-heading-lg' }, proc),
            h('svg', { className: 'i20 rm-proc-caret', 'aria-hidden': 'true' }, h('use', { href: '#i-chevron-down' })))}),
        h('div', { className: 'rm-cyc' }, h(Select, { value: cyc, onChange: setCyc, options: CYCLES, className: 'sw-dd sw-dd-r' }))),
      (!isClerk() && OTHER_PROCS.indexOf(proc) >= 0)
        ? h(NoAccessBody, { noun: 'Process', subject: proc, product: props.product, proc: proc, onHome: function () { go('#/home'); } })
        : proc === 'Overview'
          ? h((window.ELMRoadmapOverview || {}).View || 'div', { onOpenProcess: setProc })
          : (tab === 'timeline' ? h(TimelineView, { tab: tab, setTab: setTab }) : h(TableView, { tab: tab, setTab: setTab })));
  }

  // 권한 없음 본문 — 제품/Process 공용. (Product 게이팅 + Process 스위처 미담당 선택에서 재사용)
  // 권한 신청 = 공용 모달(perm-request.js). 컨텍스트 진입이므로 공정을 기본 선택해 넘긴다.
  function NoAccessBody(props) {
    var op = useState(false), open = op[0], setOpen = op[1];
    var dn = useState(null), done = dn[0], setDone = dn[1];
    var PR = window.ELMPermRequest || {};
    var clerk = PR.clerkOf ? PR.clerkOf(props.product) : (window.ELMCycles && window.ELMCycles.ME) || 'Lee Ganza';
    return h('div', { className: 'rm-noaccess' },
      h('div', { className: 'empty-state' },
        h('div', { className: 'empty-state__ic' }, ic('lock', 20)),
        h('h2', null, '이 ' + (props.noun || 'Product') + ' — you don\'t have permission to view'),
        h('p', null, props.subject + ' can only be viewed by users with assigned permission.', h('br'), 'If you need access, request it from the coordinator.'),
        done
          ? h(React.Fragment, null,
              h('div', { className: 'rm-noaccess-done' }, ic('status-success', 16), h('span', null, '권한 ' + done.count + ' request(s) submitted. ' + clerk + ' Available after coordinator approval.')),
              h('div', { className: 'rm-noaccess-cta' },
                h(Button, { variant: 'ghost', size: 'md', onClick: props.onHome || function () { go('#/home'); } }, 'Go to home'),
                h(Button, { variant: 'tertiary', size: 'md', iconLeft: 'person', onClick: function () { go('#/my-permissions'); } }, 'Check in My Permissions')))
          : h('div', { className: 'rm-noaccess-cta' },
              h(Button, { variant: 'ghost', size: 'md', onClick: props.onHome || function () { go('#/home'); } }, 'Go to home'),
              h(Button, { variant: 'secondary', size: 'md', onClick: function () { setOpen(true); } }, 'Request permission'))),
      PR.RequestModal ? h(PR.RequestModal, {
        open: open, product: props.product, proc: props.proc || null,
        onClose: function () { setOpen(false); },
        onSubmit: function (r) { setOpen(false); setDone({ count: r.count }); }
      }) : null);
  }

  var MEMBER_PROC = (window.ELMCycles && window.ELMCycles.MEMBER_PROC) || [];
  function memberHasProduct(p) { return MEMBER_PROC.some(function (m) { return m.product === p; }); }
  // 권한 없음 화면 — 일반(멤버)이 담당 권한이 없는 Product 로드맵을 열 때. 권한 신청 CTA 포함.
  function NoAccess(props) {
    return h('div', { className: 'stub-wrap rm-noaccess-wrap' },
      h('div', { className: 'stub-phead' }, h('h1', { className: 'font-heading-lg' }, props.product + ' Roadmap')),
      h(NoAccessBody, { noun: 'Product', subject: props.product + ' Roadmap', product: props.product, onHome: function () { go('#/home'); } }));
  }

  function App() {
    var c = useState(false), collapsed = c[0], setCollapsed = c[1];
    var s = useState({ open: false, kind: 'tech', mode: 'view' }), sheet = s[0], setSheet = s[1];
    _openSheet = function (kind, mode, title) { setSheet({ open: true, kind: kind, mode: mode, title: title || '' }); };
    // 데모 가이드가 스텝에서 상세/작성 시트를 열 수 있도록 전역 노출(역할 디스패처가 호출).
    window.ELMRoadmapOpenSheet = _openSheet;
    var product = readProduct();
    var urlProc = readProc();
    // 게이팅 = 조회 전용 역할(일반·멤버)가 담당 권한 없는 제품을 열 때만. 간사·작성(쓰기) 역할은 예외.
    var gated = !isClerk() && !canWrite() && !memberHasProduct(product);
    var Shell = window.ELMShell || {};
    var Sheets = window.ELMRoadmapSheets || {};
    function railSelect(k) {
      if (k === 'roadmap') return;
      if (k === 'home') { go('#/home'); return; }
    }
    return h('div', { className: 'app has-topbar' },
      h(Shell.TopBar, { onBrand: function () { go('#/home'); } }),
      h(Shell.ModuleRail, { activeKey: 'roadmap', onSelect: railSelect }),
      h(Shell.SideRail, { module: 'roadmap', active: urlProc ? { proc: urlProc } : { product: product } }),
      h('div', { className: 'main' }, h('main', { className: 'scroll' }, gated ? h(NoAccess, { product: product }) : h(Content, { product: product }))),
      Sheets.RoadmapSheet ? h(Sheets.RoadmapSheet, { open: sheet.open, kind: sheet.kind, mode: sheet.mode, title: sheet.title, product: product, proc: urlProc || 'Process A-1', onClose: function () { setSheet({ open: false, kind: sheet.kind, mode: sheet.mode }); }, onEdit: function () { setSheet({ open: true, kind: sheet.kind, mode: 'edit', title: sheet.title }); } }) : null);
  }

  function readProc() {
    try {
      var src = (window.ELMSPA && window.ELMSPA.query) ? window.ELMSPA.query() : new URLSearchParams(location.search);
      var pr = src.get('proc'); if (pr) return decodeURIComponent(pr);
    } catch (e) {}
    return '';
  }

  function readProduct() {
    try {
      var src = (window.ELMSPA && window.ELMSPA.query) ? window.ELMSPA.query() : new URLSearchParams(location.search);
      var p = src.get('p'); if (p) { p = decodeURIComponent(p); if (PRODUCTS.indexOf(p) >= 0) return p; }
    } catch (e) {}
    return PRODUCTS[1] || PRODUCTS[0];
  }

  // 화면 데모 컨트롤 (사이드시트 노출 — 아이템 인터랙션 대체)
  function onThis() { return window.ELMSPA && window.ELMSPA.currentId && window.ELMSPA.currentId() === 'product-roadmap'; }
  function setupDemoActions() {
    // 상세/편집 데모 버튼 제거 — 실제 아이템 인터랙션(카드 클릭·미니 툴바 '상세')으로 대체.
    // 데모 액션 노출/초기화는 spa.js가 중앙에서 소유(providers). 여기서 window.ELMDemoActions를 만지지 않는다.
  }

  function mount(el) {
    setupDemoActions();
    var root = ReactDOM.createRoot(el);
    if (ReactDOM.flushSync) ReactDOM.flushSync(function () { root.render(h(App)); });
    else root.render(h(App));
    return root;
  }
  // 역할 디스패처(roadmap-empty-app.js)가 조회/작성 화면을 골라 띄울 수 있도록 mount 노출.
  window.ELMRoadmapViewMount = mount;
  // standalone(Equipment 로드맵.html 등, 디스패처 미로딩) 대비 자체 등록도 유지 — ELM.html에선 뒤에 로드되는 디스패처가 덮어씀.
  if (window.ELMSPA && window.ELMSPA.register) window.ELMSPA.register('product-roadmap', mount);
  else mount(document.getElementById('app'));
})();
