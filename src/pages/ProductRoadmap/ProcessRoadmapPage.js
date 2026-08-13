/* Process 로드맵 조회 — 첫 진입(empty / first-run) 화면 + 타겟 Product 등록.
   · 추가 액션은 채워진 뒤에도 그대로 쓰는 영속 컨트롤:
       - 상단 '추가하기'(메뉴) = 보장된 단일 진입점.
       - 타겟Product 트랙의 빈 공간 클릭 = 그 '월' 위치에서 인라인 생성(별도 추가 행 없음 — 공간 절약).
         hover 시 ＋ 고스트로 생성 위치를 미리보기. (Linear/Notion timeline/Calendar 류 패턴)
   · 타겟 Product 등록: 명칭·사양·기간(연·월)을 Modal 폼으로 입력 → 헤더 타임라인에 막대로 추가.
     겹치는 구간은 레인으로 자동 패킹. 막대 hover 시 삭제.
   · 일정은 '월' 기준(총 60개월) — 막대 위치/길이는 월 단위로 계산(분기 축은 가독용 눈금).
   · MTS 지표·설비·요소기술 추가는 다음 단계(현재 토스트 안내).
   · 셸·골격(rm-*)·토큰은 기존 EDS/로드맵 정의 재사용. SPA 라우터 없이 #app 직접 mount. */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var Button = E.Button, Badge = E.Badge, Breadcrumb = E.Breadcrumb, Input = E.Input, Menu = E.Menu, Modal = E.Modal, Select = E.Select, SideSheet = E.SideSheet, Tooltip = E.Tooltip;
  var h = React.createElement;
  var useState = React.useState, useEffect = React.useEffect, useRef = React.useRef;

  function ic(name, sz) { return h('svg', { className: 'i' + (sz || 16), 'aria-hidden': 'true' }, h('use', { href: '#i-' + name })); }

  var YEARS = [2026, 2027, 2028, 2029, 2030];
  var MN = YEARS.length * 12;                  // 전체 개월 수(60)
  var EQ_PITCH = 64;                           // Equipment 아이템 행 피치(원본과 동일: 카드 50 + 여백)
  function pctM(m) { return (m + 0.5) / MN * 100; }   // 월 셀의 '중앙'에 앵커 → 1월·12월이 양 끝에서 대칭
  function idxToYM(idx) { return { y: String(YEARS[Math.floor(idx / 12)]), m: String(idx % 12 + 1) }; }
  function monthLabel(idx) { var y = YEARS[Math.floor(idx / 12)], m = idx % 12 + 1; return y + '.' + (m < 10 ? '0' + m : m); }
  function showTip(track, leftPct, topPx, text) { var t = track.querySelector('.rm-tip'); if (!t) { t = document.createElement('div'); t.className = 'rm-tip'; track.appendChild(t); } t.textContent = text; t.style.left = leftPct + '%'; t.style.top = topPx + 'px'; }
  function hideTip(track) { var t = track.querySelector('.rm-tip'); if (t) t.remove(); }
  var PRODUCTS = ['Product A', 'Product B', 'Product C'];
  var MY_PROCS = ['Process A-3', 'Process A-4', 'Process A-5'];
  var OTHER_PROCS = ['Process A-1', 'Process A-2', 'Process A-6', 'Process A-7', 'Process A-8', 'Process A-9', 'Process A-10'];
  var IDENTITY = { av: '김', name: '김Equipment 프로', role: 'Part Leader', dept: 'Equipment Development Team' };

  // 기준정보(Equipment 마스터)에서 가져온 Equipment 목록 — 설비명은 직접 입력하지 않고 이 목록에서 선택.
  var EQUIP_LIB = [
    { id: 'mx', name: '믹서', proc: 'Process A-1' },
    { id: 'bm', name: '비드밀', proc: 'Process A-2' },
    { id: 'cas', name: '캐스팅기', proc: 'Process A-3' },
    { id: 'slt', name: '슬리터', proc: 'Process A-3' },
    { id: 'prt', name: '스크린 프린터', proc: 'Process A-4' },
    { id: 'lam', name: '적층기', proc: 'Process A-5' },
    { id: 'prs', name: '압착기', proc: 'Process A-5' },
    { id: 'dic', name: '절단기', proc: 'Process A-6' },
    { id: 'bbo', name: '탈바인더로', proc: 'Process A-7' },
    { id: 'snt', name: '소성로', proc: 'Process A-7' },
    { id: 'dip', name: '디핑기', proc: 'Process A-8' },
    { id: 'plt', name: '도금기', proc: 'Process A-9' },
    { id: 'aoi', name: '외관검사기', proc: 'Process A-10' },
    { id: 'lcr', name: '특성검사기', proc: 'Process A-10' }
  ];
  function findLib(id) { for (var i = 0; i < EQUIP_LIB.length; i++) { if (EQUIP_LIB[i].id === id) return EQUIP_LIB[i]; } return null; }

  // 드래그(이동·리사이즈·순서변경) 종료 후, 포인터가 시작 요소를 벗어나 있으면 브라우저가 부모(트랙)로
  // 합성 click을 올려보내 '추가' 핸들러를 오발화시킨다 — 그 다음 click 1건만 전역에서 무력화한다.
  var _rmSuppressClick = false;
  function armClickSuppress() { _rmSuppressClick = true; }
  if (typeof window !== 'undefined' && !window.__rmClickGuardInstalled) {
    window.__rmClickGuardInstalled = true;
    window.addEventListener('click', function (e) { if (_rmSuppressClick) { _rmSuppressClick = false; e.stopPropagation(); } }, true);
  }

  // 겹치는 막대를 레인(행)으로 패킹 (월 단위 start/span)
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
    return lanes;
  }

  // ── 트랙 빈 공간 클릭-생성 어포던스 (월 스냅 + ＋ 고스트) ──
  function trackMonth(e) {
    var t = e.currentTarget, r = t.getBoundingClientRect();
    var m = Math.floor((e.clientX - r.left) / r.width * MN);
    return Math.max(0, Math.min(MN - 1, m));
  }
  function ghostEl(track) {
    var g = track.querySelector('.rme-ghost');
    if (!g) { g = document.createElement('span'); g.className = 'rme-ghost'; g.innerHTML = '<svg class="i12" aria-hidden="true"><use href="#i-add"/></svg>'; track.appendChild(g); }
    return g;
  }
  function onTrackMove(e) {
    var track = e.currentTarget;
    if (e.target.closest && e.target.closest('.rm-pbar, .rme-mtspt')) { var g0 = track.querySelector('.rme-ghost'); if (g0) g0.style.display = 'none'; return; }
    var g = ghostEl(track); g.style.left = pctM(trackMonth(e)) + '%'; g.style.display = 'inline-flex';
  }
  function onTrackLeave(e) { var g = e.currentTarget.querySelector('.rme-ghost'); if (g) g.style.display = 'none'; }

  // 막대 제스처(이동/기간조정/클릭-수정) — 원본 onBarDown과 동일 규칙을 일반화(타겟 막대·Equipment 기간 공용).
  function barDown(e, b, onCommit, onEdit) {
    if (e.button !== 0) return;
    var barEl = e.currentTarget;
    var mode = e.target.closest('.rme-rz-r') ? 'r' : 'move';
    var track = barEl.closest('.rme-track');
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
      var lbl = mode === 'move' ? monthLabel(ns) + ' ~ ' + monthLabel(ns + nsp - 1) : monthLabel(ns + nsp - 1);
      showTip(track, edgePct, barEl.offsetTop + barEl.offsetHeight / 2, lbl);
    }
    function up() {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      hideTip(track); barEl.classList.remove('is-dragging');
      if (moved) { armClickSuppress(); onCommit(b, ns, nsp); } else onEdit(b);
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }

  // ── 사이드 내비 ──
  function navItem(label, active) {
    return h('button', { className: 'snav-item' + (active ? ' active' : ''), 'aria-current': active ? 'page' : undefined, key: label }, h('span', null, label));
  }
  function SideRail(props) {
    return h('aside', { className: 'snav' + (props.collapsed ? ' is-collapsed' : ''), id: 'snav', 'aria-label': 'Equipment 로드맵' },
      h('div', { className: 'snav-head' },
        h('span', { className: 'snav-head__title' }, 'Equipment Roadmap'),
        h(Tooltip, { label: 'Collapse side menu', position: 'left' }, h('button', { className: 'ic-btn snav-toggle', onClick: props.onCollapse, 'aria-label': 'Collapse side menu' }, ic('sidebar-collapse')))),
      h('div', { id: 'snavBody' },
        h('div', { className: 'snav-section' }, h('span', { className: 'snav-label' }, 'My Roadmap'),
          MY_PROCS.map(function (p) { return navItem(p, p === props.proc); })),
        h('div', { className: 'snav-section' }, h('span', { className: 'snav-label' }, 'Equipment Roadmap'),
          PRODUCTS.map(function (p) { return navItem(p, false); }))),
      h('div', { id: 'demoSlot', className: 'snav-foot' }));
  }

  // ── 연/분기 헤더 + 타겟 Product 막대(레인) + 빈 공간 클릭-생성 ──
  function YearHeader(props) {
    var lanes = packBars(props.targets);
    var rows = lanes.length ? lanes : [[]];      // 비어 있어도 클릭 가능한 레인 1개는 항상 노출
    function trackClick(e) { if (e.target.closest && e.target.closest('.rm-pbar')) return; props.onAdd(trackMonth(e)); }
    // 막대 제스처 — 본문 드래그=이동 · 좌/우 가장자리 드래그=기간 조정 · 무드래그 클릭=수정 (rm-item 규칙 차용)
    function onBarDown(e, b) {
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
        var lbl = mode === 'move' ? monthLabel(ns) + ' ~ ' + monthLabel(ns + nsp - 1) : monthLabel(ns + nsp - 1);
        showTip(track, edgePct, barEl.offsetTop + barEl.offsetHeight / 2, lbl);
      }
      function up() {
        window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
        hideTip(track); barEl.classList.remove('is-dragging');
        if (moved) { armClickSuppress(); props.onCommit(b.id, ns, nsp); } else props.onEdit(b);
      }
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    }
    return h('div', { className: 'rm-head' },
      h('div', { className: 'rm-head__lab' },
        h('span', { className: 'rm-head__nm' }, 'Product A'),
        h('span', { className: 'rm-head__sub' }, 'Target product')),
      YEARS.map(function (y, yi) {
        return h('div', { className: 'rm-year' + (yi === 0 ? ' rm-year--first' : ''), key: y, style: { gridColumn: (2 + yi * 4) + ' / span 4', gridRow: 1 } },
          h('div', { className: 'rm-year__y' }, y),
          h('div', { className: 'rm-year__qs' }, ['1Q', '2Q', '3Q', '4Q'].map(function (q) { return h('span', { className: 'rm-year__q', key: q }, q); })));
      }),
      rows.map(function (lane, li) {
        return h('div', { className: 'rm-pbar-row' + (li === 0 ? ' rme-row-first' : '') + (li === rows.length - 1 ? ' rme-row-last' : ''), key: 'l' + li, style: { gridRow: 2 + li } },
          h('div', { className: 'rm-pbar-track rme-track' + (lane.length === 0 ? ' rme-track--empty' : ''), onClick: trackClick, onMouseMove: onTrackMove, onMouseLeave: onTrackLeave },
            lane.map(function (b) {
              return h('div', { className: 'rm-pbar', key: b.id, title: 'Click = edit · Drag = move · Edge = duration', style: { left: pctM(b.start) + '%', width: pctM(b.span) + '%' }, onPointerDown: function (e) { onBarDown(e, b); } },
                h('span', { className: 'rme-rz rme-rz-r', 'aria-hidden': 'true' }),
                h('span', { className: 'rm-pbar__nm' }, b.name),
                h('span', { className: 'rme-pbar-edit', 'aria-hidden': 'true' }, ic('edit', 12)),
                b.desc ? h('span', { className: 'rm-pbar__d' }, '(' + b.desc + ')') : null);
            })));
      }));
  }

  // ── 폼 헬퍼 ──
  function field(lab, req, ctrl) {
    return h('div', { className: 'rme-field' },
      h('label', { className: 'rme-field__lab' }, lab, req ? h('span', { className: 'rme-req' }, '*') : null), ctrl);
  }
  function periodRow(lab, yState, mState, yearOpts, monthOpts) {
    return h('div', { className: 'rme-period__row' },
      h('span', { className: 'rme-period__sub' }, lab),
      h(Select, { value: yState[0], onChange: yState[1], options: yearOpts }),
      h(Select, { value: mState[0], onChange: mState[1], options: monthOpts }));
  }

  // ── 타겟 Product 등록/수정 Modal ──
  function TargetModal(props) {
    var ed = props.edit;
    var n = useState(''), name = n[0];
    var d = useState(''), desc = d[0];
    var sy = useState('2025'), sm = useState('1'), ey = useState('2025'), em = useState('12');
    useEffect(function () {
      if (!props.open) return;
      if (ed) {
        var es = idxToYM(ed.start), ee = idxToYM(ed.start + ed.span - 1);
        n[1](ed.name); d[1](ed.desc || ''); sy[1](es.y); sm[1](es.m); ey[1](ee.y); em[1](ee.m);
      } else {
        var ps = props.preset != null ? props.preset : 0;
        var pe = props.preset != null ? Math.min(props.preset + 11, MN - 1) : 11;
        var s = idxToYM(ps), e = idxToYM(pe);
        n[1](''); d[1](''); sy[1](s.y); sm[1](s.m); ey[1](e.y); em[1](e.m);
      }
    }, [props.open, props.preset, ed]);

    var yearOpts = YEARS.map(function (y) { return { value: String(y), label: String(y) }; });
    var monthOpts = []; for (var i = 1; i <= 12; i++) monthOpts.push({ value: String(i), label: String(i) });
    var startIdx = YEARS.indexOf(parseInt(sy[0], 10)) * 12 + (parseInt(sm[0], 10) - 1);
    var endIdx = YEARS.indexOf(parseInt(ey[0], 10)) * 12 + (parseInt(em[0], 10) - 1);
    var periodInvalid = endIdx < startIdx;
    var invalid = !name.trim() || periodInvalid;
    function submit() {
      if (invalid) return;
      props.onSubmit({ id: ed ? ed.id : 't' + Date.now(), name: name.trim(), desc: desc.trim(), start: startIdx, span: endIdx - startIdx + 1 });
    }

    return h(Modal, {
      open: props.open, onClose: props.onClose, size: 'sm', title: ed ? 'Edit target product' : 'Register target product', className: 'rme-modal',
      footerLeft: ed ? h(Button, { variant: 'ghost', iconLeft: 'delete', onClick: function () { props.onDelete(ed.id); } }, 'Delete') : null,
      footer: [
        h(Button, { key: 'c', variant: 'ghost', onClick: props.onClose }, 'Cancel'),
        h(Button, { key: 's', variant: 'secondary', iconLeft: ed ? 'check-mark' : 'add', disabled: invalid, onClick: submit }, ed ? 'Save' : 'Register')
      ]
    },
      h('div', { className: 'rme-form' },
        field('Name', true, h(Input, { value: name, onChange: n[1], placeholder: 'e.g. Product A', autoFocus: true })),
        field('Spec', false, h(Input, { value: desc, onChange: d[1], placeholder: 'e.g. Spec A (optional)' })),
        field('Start', true, h('div', { className: 'rme-period__sel' },
          h(Select, { value: sy[0], onChange: sy[1], options: yearOpts }),
          h(Select, { value: sm[0], onChange: sm[1], options: monthOpts }))),
        h('div', { className: 'rme-field' },
          h('label', { className: 'rme-field__lab' }, 'End', h('span', { className: 'rme-req' }, '*')),
          h('div', { className: 'rme-period__sel' },
            h(Select, { value: ey[0], onChange: ey[1], options: yearOpts }),
            h(Select, { value: em[0], onChange: em[1], options: monthOpts })),
          periodInvalid ? h('div', { className: 'rme-err' }, ic('status-warning', 12), 'End is earlier than start.') : null)));
  }

  // ── MTS 지표 밴드 (Product 헤더 아래) ──
  //  · 타겟 Product 등록과 무관하게 항상 노출 — 빈 화면에서도 '＋ MTS 지표 추가' 시작 행(골격)이 존재.
  //  · 지표 정의(명칭·단위)와 목표값을 분리: 지표는 모달로 명칭·단위만, 목표값은 행 트랙의 빈 공간을 클릭해
  //    연·월·값으로 찍어 넣는다(타겟 Product 막대 생성과 동일한 인라인 패턴).
  function ymToIdx(y, m) { return YEARS.indexOf(parseInt(y, 10)) * 12 + (parseInt(m, 10) - 1); }

  // 행-이동(재정렬) — 원본 roadmap-app.js의 지표 드래그 패턴 차용(단일 밴드라 같은 밴드 내 순서만).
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
  function startRowDrag(e, rowSel, onReorder) {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    var row = e.currentTarget.closest(rowSel); if (!row) return;
    var band = row.parentElement; if (!band) return;
    var all = [].slice.call(band.querySelectorAll(rowSel));
    var fromIdx = all.indexOf(row);
    var label = (row.querySelector('.rm-lab__t') || {}).textContent || 'Item';
    var chip = makeDragChip(label); document.body.appendChild(chip);
    row.classList.add('is-dragging');
    var insertIdx = fromIdx, line = null, moved = false, sx = e.clientX, sy = e.clientY;
    function mv(ev) {
      if (!moved && Math.abs(ev.clientX - sx) < 4 && Math.abs(ev.clientY - sy) < 4) return;
      moved = true;
      chip.style.left = (ev.clientX + 12) + 'px'; chip.style.top = (ev.clientY + 14) + 'px';
      if (line) { line.remove(); line = null; }
      var rows = [].slice.call(band.querySelectorAll(rowSel));
      var before = null, bi = rows.length;
      for (var i = 0; i < rows.length; i++) { var r = rows[i].getBoundingClientRect(); if (ev.clientY < r.top + r.height / 2) { before = rows[i]; bi = i; break; } }
      insertIdx = bi;
      var ref = before || rows[rows.length - 1];
      line = rowLine(band, ref, !before);
    }
    function up() {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (line) line.remove(); chip.remove(); row.classList.remove('is-dragging');
      if (moved) armClickSuppress();
      if (moved && insertIdx !== fromIdx && insertIdx !== fromIdx + 1) onReorder(fromIdx, insertIdx);
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  // ── 규칙 1: 단일 MTS 지표 행 드래그 ──────────────────────────────
  //  · 같은 밴드 내 재정렬 · 다른 MTS 그룹 밴드로 이동 · 마지막 그룹 아래(설비까지 지난 지점)로 빼면 → 새 그룹으로 분리.
  //  · onMove(srcGid, srcIdx, dstGid, insertIdx) / onSplit(srcGid, srcIdx).
  function startMetricDragG(e, onMove, onSplit) {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    var row = e.currentTarget.closest('.rme-mts-row'); if (!row) return;
    var root = row.closest('.rm-gantt'); if (!root) return;
    root.classList.add('is-moving'); row.classList.add('is-dragging');
    var srcGid = row.getAttribute('data-group');
    var srcIdx = parseInt(row.getAttribute('data-midx'), 10);
    var label = (row.querySelector('.rm-lab__t') || {}).textContent || 'Metric';
    var chip = makeDragChip(label); document.body.appendChild(chip);
    var target = null, line = null, moved = false, sx = e.clientX, sy = e.clientY;
    function clearDrop() { root.querySelectorAll('.rm-group__mts.is-metricdrop').forEach(function (b) { b.classList.remove('is-metricdrop'); }); }
    function mv(ev) {
      if (!moved && Math.abs(ev.clientX - sx) < 4 && Math.abs(ev.clientY - sy) < 4) return;
      moved = true;
      chip.style.left = (ev.clientX + 12) + 'px'; chip.style.top = (ev.clientY + 14) + 'px';
      if (line) { line.remove(); line = null; } clearDrop();
      var groups = [].slice.call(root.querySelectorAll('.rm-group')); if (!groups.length) { target = null; return; }
      var lastG = groups[groups.length - 1];
      var srcG = root.querySelector('.rm-group[data-group="' + srcGid + '"]');
      var srcMetricCount = srcG ? srcG.querySelectorAll('.rme-mts-row').length : 0;
      // 분리 존: 마지막 그룹의 아래(설비까지 지난 지점) — 단, 소스 그룹에 지표가 2개 이상일 때만.
      if (ev.clientY > lastG.getBoundingClientRect().bottom && srcMetricCount >= 2) {
        line = rowLine(root, lastG, true);
        var t0 = chip.querySelector('.rm-dragchip__t'); if (t0) t0.textContent = label + '  → split into new group';
        target = { split: true }; return;
      }
      var grp = null; var under = document.elementFromPoint(ev.clientX, ev.clientY);
      if (under) grp = under.closest('.rm-group');
      if (!grp) {
        for (var gi = 0; gi < groups.length; gi++) { var gr = groups[gi].getBoundingClientRect(); if (ev.clientY >= gr.top && ev.clientY <= gr.bottom) { grp = groups[gi]; break; } }
        if (!grp) grp = groups[ev.clientY < groups[0].getBoundingClientRect().top ? 0 : groups.length - 1];
      }
      if (!grp) { target = null; return; }
      var band = grp.querySelector('.rm-group__mts'); var gid = grp.getAttribute('data-group');
      var brows = [].slice.call(band.querySelectorAll('.rme-mts-row'));
      var before = null;
      for (var i = 0; i < brows.length; i++) { var r = brows[i].getBoundingClientRect(); if (ev.clientY < r.top + r.height / 2) { before = brows[i]; break; } }
      band.classList.add('is-metricdrop');
      if (!brows.length) { target = { gid: gid, idx: 0 }; }
      else {
        var ref, after;
        if (before) { ref = before; after = false; target = { gid: gid, idx: parseInt(before.getAttribute('data-midx'), 10) }; }
        else { ref = brows[brows.length - 1]; after = true; target = { gid: gid, idx: brows.length }; }
        line = rowLine(root, ref, after);
      }
      var t = chip.querySelector('.rm-dragchip__t'); if (t) t.textContent = label + (gid !== srcGid ? '  → to another group' : '');
    }
    function up() {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (line) line.remove(); clearDrop(); chip.remove(); root.classList.remove('is-moving'); row.classList.remove('is-dragging');
      if (moved) armClickSuppress();
      if (!moved || !target) return;
      if (target.split) onSplit(srcGid, srcIdx);
      else onMove(srcGid, srcIdx, target.gid, target.idx);
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }

  // ── 규칙 2: MTS 그룹 전체(지표+설비) 드래그 ──────────────────────
  //  · 그룹 순서 이동 · 다른 그룹 MTS 밴드 위로 드롭하면 병합. onGroupMove(srcG, { mode, group|before }).
  function startGroupDragG(e, onGroupMove) {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    var group = e.currentTarget.closest('.rm-group'); if (!group) return;
    var root = group.closest('.rm-gantt'); if (!root) return;
    root.classList.add('is-moving'); group.classList.add('is-dragging');
    var srcG = group.getAttribute('data-group');
    var chip = makeDragChip('MTS group'); document.body.appendChild(chip);
    var target = null, line = null, moved = false, sx = e.clientX, sy = e.clientY;
    function clearMerge() { root.querySelectorAll('.rm-group.is-mergetarget').forEach(function (g) { g.classList.remove('is-mergetarget'); }); }
    function mv(ev) {
      if (!moved && Math.abs(ev.clientX - sx) < 4 && Math.abs(ev.clientY - sy) < 4) return;
      moved = true;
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
        var ref = before || groups[groups.length - 1]; if (ref) line = rowLine(root, ref, !before);
        chip.classList.remove('is-merge'); chip.querySelector('.rm-dragchip__t').textContent = 'Reorder';
        target = { mode: 'reorder', before: before ? before.getAttribute('data-group') : null };
      }
    }
    function up() {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (line) line.remove(); chip.remove(); clearMerge(); root.classList.remove('is-moving'); group.classList.remove('is-dragging');
      if (moved) armClickSuppress();
      if (moved && target) onGroupMove(srcG, target);
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }

  function MtsRowG(props) {
    var m = props.m;
    return h('div', { className: 'rm-row rm-row--mts rme-mts-row', key: m.id, 'data-group': props.gid, 'data-midx': props.midx },
      h('div', { className: 'rm-lab rme-mts-lab', onClick: function () { props.onEditMeta(m); }, title: 'Edit metric name/unit' },
        h('span', { className: 'rm-grip rm-mts-grip', title: 'Drag: reorder · move to another group · drop below to split into a new group', onPointerDown: props.onRowDrag, onClick: function (e) { e.stopPropagation(); } }, ic('drag-handle-vertical', 14)),
        h('span', { className: 'rm-lab__t' }, m.label),
        m.unit ? h('span', { className: 'rm-lab__u' }, m.unit) : null,
        h('span', { className: 'rme-mts-edit', 'aria-hidden': 'true' }, ic('edit', 12)),
        h('span', { className: 'rme-mts-lab__r' },
          h(Tooltip, { label: 'Add MTS metric', position: 'right' }, h(Button, { variant: 'ghost', size: 'sm', iconOnly: 'add', 'aria-label': 'Add MTS metric', onClick: function (e) { e.stopPropagation(); props.onAddMeta(props.gid); } })))),
      h('div', { className: 'rm-mts-track rme-mtrack', style: { gridColumn: '2 / -1', gridRow: 1 },
        onClick: function (e) { if (e.target.closest && e.target.closest('.rme-mtspt')) return; props.onAddPoint(m, trackMonth(e)); },
        onMouseMove: onTrackMove, onMouseLeave: onTrackLeave },
        (m.points || []).map(function (p) {
          var pm = pctM(p.m);   // 우단 라벨 짤림 방지는 렌더 후 실측(adjustMtsEdges)으로 필요할 때만 뒤집음
          return h('div', { className: 'rme-mtspt', key: p.id, 'data-pm': pm, style: { left: pm + '%' },
            title: monthLabel(p.m) + ' · Click = edit', onClick: function (e) { e.stopPropagation(); props.onEditPoint(m, p); } },
            h('span', { className: 'rme-mtspt__node' }), h('span', { className: 'rme-mtspt__v' }, p.value));
        })));
  }
  // MTS 밴드(그룹 헤더) — 그룹 그립(그룹 2개 이상일 때만) + 지표 행들. 지표 0개면 '지표 추가' 시작 행.
  function MtsGroupBand(props) {
    var g = props.g;
    var rows = g.metrics.length
      ? g.metrics.map(function (m, i) {
          return MtsRowG({ key: m.id, m: m, gid: g.id, midx: i, isLast: i === g.metrics.length - 1,
            onEditMeta: props.onEditMeta, onAddMeta: props.onAddMeta, onAddPoint: props.onAddPoint, onEditPoint: props.onEditPoint, onRowDrag: props.onRowDrag });
        })
      : [h('div', { className: 'rm-row rm-row--mts rme-mts-emptyrow', key: 'empty' },
          h('div', { className: 'rm-lab rme-mts-emptyrow__lab' },
            h(Button, { variant: 'ghost', size: 'sm', iconLeft: 'add', onClick: function () { props.onAddMeta(g.id); } }, 'Add metric')))];
    return h('div', { className: 'rm-group__mts' },
      props.showGroupGrip
        ? h('span', { className: 'rm-grip rm-group__grip', title: 'Drag to move the whole MTS group (metrics + equipment)',
            onPointerDown: props.onGroupDrag,
            onMouseEnter: function (e) { var gp = e.currentTarget.closest('.rm-group'); if (gp) gp.classList.add('is-grabz'); },
            onMouseLeave: function (e) { var gp = e.currentTarget.closest('.rm-group'); if (gp) gp.classList.remove('is-grabz'); } },
            ic('drag-handle-vertical', 16))
        : null,
      rows);
  }

  // ── ① 지표 명칭·단위 Modal (값과 분리) ──
  function MtsMetaModal(props) {
    var ed = props.edit;
    var n = useState(''), label = n[0];
    var u = useState(''), unit = u[0];
    useEffect(function () {
      if (!props.open) return;
      if (ed) { n[1](ed.label); u[1](ed.unit || ''); } else { n[1](''); u[1](''); }
    }, [props.open, ed]);
    var invalid = !label.trim();
    function submit() { if (invalid) return; props.onSubmit({ id: ed ? ed.id : 'm' + Date.now(), label: label.trim(), unit: unit.trim() }); }
    return h(Modal, {
      open: props.open, onClose: props.onClose, size: 'sm', title: ed ? 'Edit MTS metric' : 'Register MTS metric', className: 'rme-modal',
      footerLeft: ed ? h(Button, { variant: 'ghost', iconLeft: 'delete', onClick: function () { props.onDelete(ed.id); } }, 'Delete') : null,
      footer: [
        h(Button, { key: 'c', variant: 'ghost', onClick: props.onClose }, 'Cancel'),
        h(Button, { key: 's', variant: 'secondary', iconLeft: ed ? 'check-mark' : 'add', disabled: invalid, onClick: submit }, ed ? 'Save' : 'Register')
      ]
    },
      h('div', { className: 'rme-form' },
        field('Metric name', true, h(Input, { value: label, onChange: n[1], placeholder: 'e.g. Capacity', autoFocus: true })),
        field('Unit', false, h(Input, { value: unit, onChange: u[1], placeholder: 'e.g. µF (optional)' }))));
  }

  // ── ② 목표값 Modal (연·월·값 — 트랙 빈 공간 클릭으로 진입) ──
  function MtsPointModal(props) {
    var ctx = props.ctx || {};
    var ed = ctx.edit;
    var sy = useState('2025'), sm = useState('1');
    var vv = useState(''), val = vv[0];
    useEffect(function () {
      if (!props.open) return;
      var idx = ctx.preset != null ? ctx.preset : 0;
      var ym = idxToYM(idx);
      sy[1](ym.y); sm[1](ym.m); vv[1](ed ? String(ed.value) : '');
    }, [props.open, props.ctx]);
    var yearOpts = YEARS.map(function (y) { return { value: String(y), label: String(y) }; });
    var monthOpts = []; for (var i = 1; i <= 12; i++) monthOpts.push({ value: String(i), label: String(i) });
    var valStr = val.trim();
    var valErr = valStr !== '' && /[A-Za-z\uAC00-\uD7A3\u3130-\u318F]/.test(valStr);   // 숫자·특수기호 외 텍스트 입력 시 에러. 특수기호 허용.
    var invalid = !valStr || valErr;
    function submit() { if (invalid) return; props.onSubmit({ id: ed ? ed.id : 'p' + Date.now(), m: ymToIdx(sy[0], sm[0]), value: val.trim() }); }
    return h(Modal, {
      open: props.open, onClose: props.onClose, size: 'sm', title: ed ? 'Edit target value' : 'Add target value', className: 'rme-modal',
      footerLeft: ed ? h(Button, { variant: 'ghost', iconLeft: 'delete', onClick: function () { props.onDelete(ed); } }, 'Delete') : null,
      footer: [
        h(Button, { key: 'c', variant: 'ghost', onClick: props.onClose }, 'Cancel'),
        h(Button, { key: 's', variant: 'secondary', iconLeft: ed ? 'check-mark' : 'add', disabled: invalid, onClick: submit }, ed ? 'Save' : 'Add')
      ]
    },
      h('div', { className: 'rme-form' },
        ctx.metricLabel ? h('div', { className: 'rme-pt-ctx' },
          h('span', { className: 'rme-pt-ctx__k' }, 'Metric'),
          h('span', { className: 'rme-pt-ctx__v' }, ctx.metricLabel + (ctx.metricUnit ? ' (' + ctx.metricUnit + ')' : ''))) : null,
        field('Timing', true, h('div', { className: 'rme-period__sel' },
          h(Select, { value: sy[0], onChange: sy[1], options: yearOpts }),
          h(Select, { value: sm[0], onChange: sm[1], options: monthOpts }))),
        h('div', { className: 'rme-field' },
          h('label', { className: 'rme-field__lab' }, 'Target value', h('span', { className: 'rme-req' }, '*')),
          h(Input, { value: val, onChange: vv[1], placeholder: 'e.g. 0.22' + (ctx.metricUnit || ''), autoFocus: true, error: valErr }),
          valErr ? h('div', { style: { marginTop: 'var(--space-1)', font: '400 12px/1.4 var(--font)', color: 'var(--text-danger)' } }, 'Enter a number (symbols allowed).') : null)));
  }

  // ── Equipment 밴드 (MTS 밴드 아래) ──
  //  · 원본 Equipment 레인과 동일한 모습: 좌측 라벨(설비명+그립, 상단 정렬) + 우측 트랙에 8px 회색 레일 + 흰 아이템 카드.
  //  · 설비명은 직접 입력하지 않고 기준정보 Equipment 마스터에서 Select로 선택.
  //  · 기간(카드)은 타겟·MTS와 동일 어포던스: 레일 빈 곳 클릭=생성, 카드 드래그=이동·우측 가장자리=기간, 클릭=수정.
  function EquipLane(eq, isLast, p) {
    var bars = eq.bars || [];
    var rows = packBars(bars);
    var rowOf = {}; rows.forEach(function (row, ri) { row.forEach(function (b) { rowOf[b.id] = ri; }); });
    var rowCount = Math.max(1, rows.length);
    var rails = [];
    for (var ri = 0; ri < rowCount; ri++) { rails.push(h('div', { className: 'rm-rail', key: 'rail' + ri, style: { top: (ri * EQ_PITCH + 21) + 'px' } })); }
    return h('div', { className: 'rm-lane rme-equip-lane', key: eq.id, 'data-eq': eq.id },
      h('div', { className: 'rm-row rm-lane__row' },
        h('div', { className: 'rm-lab rme-equip-lab', onClick: function () { p.onEditEquip(eq); }, title: 'Change/delete equipment' },
          h('span', { className: 'rm-grip rm-lane__grip', title: 'Drag to reorder equipment', onPointerDown: function (e) { startRowDrag(e, '.rme-equip-lane', p.onReorder); }, onClick: function (e) { e.stopPropagation(); } }, ic('drag-handle-vertical', 16)),
          h('span', { className: 'rm-lab__t' }, eq.name),
          h('span', { className: 'rme-equip-edit', 'aria-hidden': 'true' }, ic('edit', 12)),
          isLast ? h('span', { className: 'rme-equip-lab__r' },
            h(Tooltip, { label: 'Add equipment', position: 'right' }, h(Button, { variant: 'ghost', size: 'sm', iconOnly: 'add', 'aria-label': 'Add equipment', onClick: function (e) { e.stopPropagation(); p.onAddEquip(); } }))) : null),
        h('div', { className: 'rm-track rme-track rme-equip-track', 'data-eq': eq.id, style: { minHeight: (rowCount * EQ_PITCH) + 'px' },
          onClick: function (e) { if (e.target.closest && e.target.closest('.rm-item')) return; p.onAddBar(eq, trackMonth(e)); },
          onMouseMove: onTrackMove, onMouseLeave: onTrackLeave },
          rails,
          bars.map(function (b) {
            return h('div', {
              className: 'rm-item rme-equip-item', key: b.id, title: 'Click = edit · Drag = move · Edge = duration',
              style: { left: pctM(b.start) + '%', width: pctM(b.span) + '%', top: (rowOf[b.id] * EQ_PITCH) + 'px' },
              onPointerDown: function (e) { barDown(e, b, function (bb, ns, nsp) { p.onCommitBar(eq, bb, ns, nsp); }, function (bb) { p.onEditBar(eq, bb); }); }
            },
              h('span', { className: 'rme-rz rme-rz-r', 'aria-hidden': 'true' }),
              h('div', { className: 'rm-item__card' },
                h('div', { className: 'rm-item__head' },
                  h('div', { className: 'rm-item__t' }, monthLabel(b.start) + ' ~ ' + monthLabel(b.start + b.span - 1)),
                  h('span', { className: 'rme-equip-item-edit', 'aria-hidden': 'true' }, ic('edit', 12)))));
          }))));
  }
  // 그룹의 Equipment 본문 — 그룹의 .rm-group__body 안에 렌더(자체 .rm-group 래퍼 없음).
  //  · 설비가 있으면 레인 나열. 없고 그룹에 지표가 있으면 'Equipment 추가' 시작 행. 완전 빈 그룹이면 아무것도 안 그림(큰 empty CTA가 담당).
  function EquipBodyG(props) {
    var hasEquips = props.equips.length > 0;
    return h('div', { className: 'rm-group__body rme-equip-body' },
      hasEquips
        ? props.equips.map(function (eq, i) { return EquipLane(eq, i === props.equips.length - 1, props); })
        : (props.showEmptyAdd
            ? h('div', { className: 'rm-row rm-row--mts rme-mts-emptyrow rme-equip-emptyrow' },
                h('div', { className: 'rm-lab rme-mts-emptyrow__lab rme-equip-emptyrow__lab' },
                  h(Button, { variant: 'ghost', size: 'sm', iconLeft: 'add', onClick: props.onAddEquip }, 'Equipment 추가')))
            : null));
  }

  // ── Equipment 선택 Modal (기준정보 마스터에서 선택 — 직접 입력 아님) ──
  function EquipMetaModal(props) {
    var ed = props.edit;
    var sv = useState(''), libId = sv[0];
    useEffect(function () { if (!props.open) return; sv[1](ed ? ed.libId : ''); }, [props.open, ed]);
    var used = props.usedLibIds || [];
    var options = EQUIP_LIB.map(function (e) {
      return { value: e.id, label: e.name + ' · ' + e.proc, disabled: used.indexOf(e.id) !== -1 && (!ed || ed.libId !== e.id) };
    });
    var invalid = !libId;
    function submit() { if (invalid) return; var lib = findLib(libId); if (!lib) return; props.onSubmit({ id: ed ? ed.id : 'e' + Date.now(), libId: lib.id, name: lib.name, proc: lib.proc }); }
    return h(Modal, {
      open: props.open, onClose: props.onClose, size: 'sm', title: ed ? 'Change equipment' : 'Add equipment', className: 'rme-modal',
      footerLeft: ed ? h(Button, { variant: 'ghost', iconLeft: 'delete', onClick: function () { props.onDelete(ed.id); } }, 'Delete') : null,
      footer: [
        h(Button, { key: 'c', variant: 'ghost', onClick: props.onClose }, 'Cancel'),
        h(Button, { key: 's', variant: 'secondary', iconLeft: ed ? 'check-mark' : 'add', disabled: invalid, onClick: submit }, ed ? 'Save' : 'Add')
      ]
    },
      h('div', { className: 'rme-form' },
        h('div', { className: 'rme-pt-ctx' },
          h('span', { className: 'rme-pt-ctx__k' }, 'Reference data'),
          h('span', { className: 'rme-pt-ctx__v' }, 'Selected from equipment master')),
        field('Equipment', true, h(Select, { value: libId, onChange: sv[1], options: options, placeholder: 'Select equipment' }))));
  }

  // ── Equipment 기간 막대 Modal (시작 연·월 + 기간 — 트랙 빈 곳 클릭으로 진입) ──
  function EquipBarModal(props) {
    var ctx = props.ctx || {};
    var ed = ctx.edit;
    var sy = useState('2025'), sm = useState('1');
    var sp = useState('6'), span = sp[0];
    useEffect(function () {
      if (!props.open) return;
      var idx = ctx.preset != null ? ctx.preset : 0;
      var ym = idxToYM(idx);
      sy[1](ym.y); sm[1](ym.m); sp[1](ed ? String(ed.span) : '6');
    }, [props.open, props.ctx]);
    var yearOpts = YEARS.map(function (y) { return { value: String(y), label: String(y) }; });
    var monthOpts = []; for (var i = 1; i <= 12; i++) monthOpts.push({ value: String(i), label: String(i) });
    var spanN = parseInt(span, 10);
    var invalid = !span || isNaN(spanN) || spanN < 1;
    function submit() {
      if (invalid) return;
      var start = ymToIdx(sy[0], sm[0]);
      var s = Math.max(1, Math.min(MN - start, spanN));
      props.onSubmit({ id: ed ? ed.id : 'b' + Date.now(), start: start, span: s });
    }
    return h(Modal, {
      open: props.open, onClose: props.onClose, size: 'sm', title: ed ? 'Edit duration' : 'Add duration', className: 'rme-modal',
      footerLeft: ed ? h(Button, { variant: 'ghost', iconLeft: 'delete', onClick: function () { props.onDelete(ed); } }, 'Delete') : null,
      footer: [
        h(Button, { key: 'c', variant: 'ghost', onClick: props.onClose }, 'Cancel'),
        h(Button, { key: 's', variant: 'secondary', iconLeft: ed ? 'check-mark' : 'add', disabled: invalid, onClick: submit }, ed ? 'Save' : 'Add')
      ]
    },
      h('div', { className: 'rme-form' },
        ctx.equipName ? h('div', { className: 'rme-pt-ctx' },
          h('span', { className: 'rme-pt-ctx__k' }, 'Equipment'),
          h('span', { className: 'rme-pt-ctx__v' }, ctx.equipName)) : null,
        field('Start', true, h('div', { className: 'rme-period__sel' },
          h(Select, { value: sy[0], onChange: sy[1], options: yearOpts }),
          h(Select, { value: sm[0], onChange: sm[1], options: monthOpts }))),
        field('Duration (months)', true, h(Input, { value: span, onChange: sp[1], placeholder: 'e.g. 6', autoFocus: true }))));
  }

  // 사이드 시트: '아이템 (설비/요소기술)' 단일 진입점 — 유형 토글로 설비·요소기술을 한 폼에서 입력.
  function ItemSheet(props) {
    var kd = useState('equip'), kind = kd[0], setKind = kd[1];
    var lv = useState(''), libId = lv[0], setLibId = lv[1];
    var nm = useState(''), name = nm[0], setName = nm[1];
    var ds = useState(''), desc = ds[0], setDesc = ds[1];
    useEffect(function () {
      if (!props.open) return;
      setKind('equip'); setLibId(''); setName(''); setDesc('');
    }, [props.open]);
    var used = props.usedLibIds || [];
    var libOptions = EQUIP_LIB.map(function (e) { return { value: e.id, label: e.name + ' · ' + e.proc, disabled: used.indexOf(e.id) !== -1 }; });
    var invalid = kind === 'equip' ? !libId : !name.trim();
    function submit() {
      if (invalid) return;
      if (kind === 'equip') { props.onSubmitEquip(libId); } else { props.onSubmitTech(name.trim(), desc.trim()); }
    }
    return h(SideSheet, { open: props.open, onClose: props.onClose, title: 'Add item', width: 'var(--sheet-w-std)',
      footer: h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)' } },
        h(Button, { variant: 'ghost', onClick: props.onClose }, 'Cancel'),
        h(Button, { variant: 'secondary', disabled: invalid, onClick: submit }, 'Add')) },
      h('div', { className: 'rme-form' },
        field('Type', true, h('div', { style: { display: 'flex', gap: 'var(--space-2)' } },
          h(Button, { variant: 'tertiary', size: 'sm', selected: kind === 'equip', onClick: function () { setKind('equip'); } }, 'Equipment'),
          h(Button, { variant: 'tertiary', size: 'sm', selected: kind === 'tech', onClick: function () { setKind('tech'); } }, 'Element tech'))),
        kind === 'equip'
          ? field('Equipment', true, h(Select, { value: libId, onChange: setLibId, options: libOptions, placeholder: 'Select equipment' }))
          : h(React.Fragment, null,
              field('Name', true, h(Input, { value: name, onChange: setName, placeholder: 'Enter element tech name', autoFocus: true })),
              field('Description', false, h(Input, { value: desc, onChange: setDesc, placeholder: 'Description (optional)' })))));
  }

  function App() {
    var c = useState(false), collapsed = c[0], setCollapsed = c[1];
    var lg = useState(false), legend = lg[0], setLegend = lg[1];
    var p = useState('Process A-3'), proc = p[0], setProc = p[1];
    var t = useState(null), toast = t[0], setToast = t[1];
    var vw = useState('timeline'), view = vw[0], setView = vw[1];
    var dlo = useState(false), dlOpen = dlo[0], setDlOpen = dlo[1];
    var iso = useState(false), itemSheetOpen = iso[0], setItemSheetOpen = iso[1];
    var isg = useState('g1'), itemSheetGid = isg[0], setItemSheetGid = isg[1];
    var tg = useState([]), targets = tg[0], setTargets = tg[1];
    var fo = useState(false), formOpen = fo[0], setFormOpen = fo[1];
    var fp = useState(null), formPreset = fp[0], setFormPreset = fp[1];
    var et = useState(null), editTarget = et[0], setEditTarget = et[1];
    // ── 데이터 모델: 제품(고정) > MTS 그룹(Equipment 포함) > Equipment 레인. 그룹은 항상 1개 이상 존재. ──
    var gg = useState([{ id: 'g1', metrics: [], equips: [] }]), groups = gg[0], setGroups = gg[1];
    var mfo = useState(false), metaOpen = mfo[0], setMetaOpen = mfo[1];
    var em = useState(null), editMeta = em[0], setEditMeta = em[1];
    var mag = useState('g1'), metaAddGid = mag[0], setMetaAddGid = mag[1];   // MTS 지표 추가 대상 그룹
    var pfo = useState(false), ptOpen = pfo[0], setPtOpen = pfo[1];
    var pc = useState(null), ptCtx = pc[0], setPtCtx = pc[1];   // { metricId, metricLabel, metricUnit, edit, preset }
    var timer = useRef();
    var efo = useState(false), equipOpen = efo[0], setEquipOpen = efo[1];
    var ee = useState(null), editEquip = ee[0], setEditEquip = ee[1];
    var eag = useState('g1'), equipAddGid = eag[0], setEquipAddGid = eag[1];   // Equipment 추가 대상 그룹
    var ebo = useState(false), barOpen = ebo[0], setBarOpen = ebo[1];
    var bc = useState(null), barCtx = bc[0], setBarCtx = bc[1];   // { equipId, equipName, edit, preset }
    // 그룹 배열을 안전하게 갱신(각 그룹의 metrics/equips 배열을 얕게 복제 후 fn 적용).
    function updateGroups(fn) {
      setGroups(function (gs) {
        var next = gs.map(function (g) { return { id: g.id, metrics: g.metrics.slice(), equips: g.equips.slice() }; });
        var r = fn(next);
        var out = r || next;
        return out.length ? out : [{ id: 'g' + Date.now(), metrics: [], equips: [] }];
      });
    }
    function newGid() { return 'g' + Date.now() + Math.floor(Math.random() * 1000); }
    var firstGid = (groups[0] && groups[0].id) || 'g1';
    var Shell = window.ELMShell || {};
    // 통합 앱(ELM.html, ELMSPA 라우터) 안에서는 모듈 레일/브랜드로 다른 화면 이동. standalone에선 no-op.
    function railSelect(k) {
      if (!window.ELMSPA) return;
      if (k === 'roadmap') return;
      if (k === 'home') { location.hash = '#/home'; return; }
      if (k === 'project') { location.hash = '#/project'; return; }
    }
    function goHome() { if (window.ELMSPA) location.hash = '#/home'; }

    function showToast(msg) { setToast(msg); clearTimeout(timer.current); timer.current = setTimeout(function () { setToast(null); }, 3200); }
    function todo(what) { showToast(what + ' add flow will be connected in the next phase.'); }
    function openTargetForm(preset) { setEditTarget(null); setFormPreset(typeof preset === 'number' ? preset : null); setFormOpen(true); }
    function openEditForm(target) { setFormPreset(null); setEditTarget(target); setFormOpen(true); }
    function saveTarget(rec) {
      var existed = false;
      setTargets(function (xs) { var next = xs.map(function (x) { if (x.id === rec.id) { existed = true; return rec; } return x; }); return existed ? next : next.concat([rec]); });
      setFormOpen(false);
      showToast('Target product ' + rec.name + ' ' + (editTarget ? 'updated' : 'registered') + '.');
    }
    function removeTarget(id) { setTargets(function (xs) { return xs.filter(function (x) { return x.id !== id; }); }); }
    function deleteFromModal(id) { removeTarget(id); setFormOpen(false); showToast('Target product deleted.'); }
    function commitTarget(id, start, span) { setTargets(function (xs) { return xs.map(function (x) { return x.id === id ? { id: x.id, name: x.name, desc: x.desc, start: start, span: span } : x; }); }); }

    // ── MTS 지표: ① 명칭·단위 정의 / ② 목표값(연·월·값) 분리 — 타겟 등록과 무관하게 시작 가능 ──
    function openMetaForm(gid) { setEditMeta(null); setMetaAddGid(typeof gid === 'string' ? gid : firstGid); setMetaOpen(true); }
    function openEditMeta(m) { setEditMeta(m); setMetaOpen(true); }
    function saveMeta(rec) {
      if (editMeta) {
        updateGroups(function (next) { next.forEach(function (g) { g.metrics = g.metrics.map(function (x) { return x.id === rec.id ? { id: x.id, label: rec.label, unit: rec.unit, points: x.points || [] } : x; }); }); });
      } else {
        updateGroups(function (next) {
          var g = next.filter(function (x) { return x.id === metaAddGid; })[0] || next[0];
          g.metrics = g.metrics.concat([{ id: rec.id, label: rec.label, unit: rec.unit, points: [] }]);
        });
      }
      setMetaOpen(false);
      showToast('MTS metric ' + rec.label + ' ' + (editMeta ? 'updated' : 'registered') + '.');
    }
    function deleteMetricFromModal(id) {
      updateGroups(function (next) {
        next.forEach(function (g) { g.metrics = g.metrics.filter(function (x) { return x.id !== id; }); });
        return next.filter(function (g) { return g.metrics.length || g.equips.length; });
      });
      setMetaOpen(false); showToast('MTS metric deleted.');
    }
    // 규칙 1 — 개별 지표 행: 그룹 내 재정렬 + 다른 그룹으로 이동. 소스 그룹이 비면 그 설비를 대상 그룹으로 이관 후 제거.
    function commitMetricMove(srcGid, srcIdx, dstGid, insertIdx) {
      updateGroups(function (next) {
        var sg = next.filter(function (x) { return x.id === srcGid; })[0];
        var dg = next.filter(function (x) { return x.id === dstGid; })[0];
        if (!sg || !dg) return;
        if (sg === dg && (insertIdx === srcIdx || insertIdx === srcIdx + 1)) return;
        var m = sg.metrics.splice(srcIdx, 1)[0]; if (m == null) return;
        var idx = (sg === dg && insertIdx > srcIdx) ? insertIdx - 1 : insertIdx;
        if (idx < 0) idx = 0; if (idx > dg.metrics.length) idx = dg.metrics.length;
        dg.metrics.splice(idx, 0, m);
        if (sg !== dg && sg.metrics.length === 0) { dg.equips = dg.equips.concat(sg.equips); return next.filter(function (g) { return g !== sg; }); }
      });
    }
    // 규칙 1(분리) — 지표를 마지막 그룹 아래로 빼면 새 그룹으로 분리(소스 그룹 지표 2개 이상일 때만).
    function commitMetricSplit(srcGid, srcIdx) {
      updateGroups(function (next) {
        var sg = next.filter(function (x) { return x.id === srcGid; })[0];
        if (!sg || sg.metrics.length < 2) return;
        var m = sg.metrics.splice(srcIdx, 1)[0]; if (m == null) return;
        next.push({ id: newGid(), metrics: [m], equips: [] });
      });
      showToast('MTS metric split into a new group.');
    }
    // 규칙 2 — 그룹 전체: 순서 이동 / 다른 그룹으로 병합.
    function commitGroupMove(srcG, target) {
      updateGroups(function (next) {
        var si = -1; for (var k = 0; k < next.length; k++) { if (next[k].id === srcG) { si = k; break; } }
        if (si < 0) return;
        if (target.mode === 'merge' && target.group !== srcG) {
          var di = -1; for (var j = 0; j < next.length; j++) { if (next[j].id === target.group) { di = j; break; } }
          if (di < 0) return;
          next[di].metrics = next[di].metrics.concat(next[si].metrics);
          next[di].equips = next[di].equips.concat(next[si].equips);
          next.splice(si, 1);
        } else if (target.mode === 'reorder') {
          var moving = next.splice(si, 1)[0];
          var idx = next.length;
          if (target.before) { for (var t = 0; t < next.length; t++) { if (next[t].id === target.before) { idx = t; break; } } }
          next.splice(idx, 0, moving);
        }
      });
    }

    // ── Equipment — 기준정보에서 선택해 레인 생성, 트랙 빈 곳 클릭으로 기간 막대 추가(타겟·MTS와 동일 어포던스) ──
    function openEquipForm(gid) { setEditEquip(null); setEquipAddGid(typeof gid === 'string' ? gid : firstGid); setEquipOpen(true); }
    function openEditEquip(equip) { setEditEquip(equip); setEquipOpen(true); }
    function saveEquip(rec) {
      if (editEquip) {
        updateGroups(function (next) { next.forEach(function (g) { g.equips = g.equips.map(function (x) { return x.id === rec.id ? { id: x.id, libId: rec.libId, name: rec.name, proc: rec.proc, bars: x.bars || [] } : x; }); }); });
      } else {
        updateGroups(function (next) {
          var g = next.filter(function (x) { return x.id === equipAddGid; })[0] || next[0];
          g.equips = g.equips.concat([{ id: rec.id, libId: rec.libId, name: rec.name, proc: rec.proc, bars: [] }]);
        });
      }
      setEquipOpen(false);
      showToast('Equipment ' + rec.name + ' ' + (editEquip ? 'changed' : 'added') + '.');
    }
    function deleteEquipFromModal(id) {
      updateGroups(function (next) { next.forEach(function (g) { g.equips = g.equips.filter(function (x) { return x.id !== id; }); }); });
      setEquipOpen(false); showToast('Equipment deleted.');
    }
    function reorderEquipInGroup(gid, fromIdx, insertIdx) {
      updateGroups(function (next) {
        var g = next.filter(function (x) { return x.id === gid; })[0]; if (!g) return;
        if (fromIdx < 0 || fromIdx >= g.equips.length) return;
        var m = g.equips.splice(fromIdx, 1)[0]; if (m == null) return;
        var idx = insertIdx > fromIdx ? insertIdx - 1 : insertIdx;
        if (idx < 0) idx = 0; if (idx > g.equips.length) idx = g.equips.length;
        g.equips.splice(idx, 0, m);
      });
    }
    function eqMap(eid, fn) { updateGroups(function (next) { next.forEach(function (g) { g.equips = g.equips.map(function (x) { return x.id === eid ? fn(x) : x; }); }); }); }
    function openBarForm(equip, preset) { setBarCtx({ equipId: equip.id, equipName: equip.name, edit: null, preset: preset }); setBarOpen(true); }
    function openEditBar(equip, bar) { setBarCtx({ equipId: equip.id, equipName: equip.name, edit: bar, preset: bar.start }); setBarOpen(true); }
    function saveBar(rec) {
      var eid = barCtx && barCtx.equipId;
      eqMap(eid, function (x) {
        var existed = false;
        var bars = (x.bars || []).map(function (b) { if (b.id === rec.id) { existed = true; return rec; } return b; });
        return { id: x.id, libId: x.libId, name: x.name, proc: x.proc, bars: existed ? bars : bars.concat([rec]) };
      });
      setBarOpen(false);
      showToast('Duration ' + (barCtx && barCtx.edit ? 'updated' : 'added') + '.');
    }
    function commitBar(equip, bar, start, span) {
      eqMap(equip.id, function (x) { return { id: x.id, libId: x.libId, name: x.name, proc: x.proc, bars: (x.bars || []).map(function (b) { return b.id === bar.id ? { id: b.id, start: start, span: span } : b; }) }; });
    }
    function deleteBarFromModal(bar) {
      var eid = barCtx && barCtx.equipId;
      eqMap(eid, function (x) { return { id: x.id, libId: x.libId, name: x.name, proc: x.proc, bars: (x.bars || []).filter(function (b) { return b.id !== bar.id; }) }; });
      setBarOpen(false); showToast('Duration deleted.');
    }
    function openPointForm(metric, preset) { setPtCtx({ metricId: metric.id, metricLabel: metric.label, metricUnit: metric.unit, edit: null, preset: preset }); setPtOpen(true); }
    function openEditPoint(metric, point) { setPtCtx({ metricId: metric.id, metricLabel: metric.label, metricUnit: metric.unit, edit: point, preset: point.m }); setPtOpen(true); }
    function savePoint(rec) {
      var mid = ptCtx && ptCtx.metricId;
      updateGroups(function (next) { next.forEach(function (g) { g.metrics = g.metrics.map(function (x) {
        if (x.id !== mid) return x;
        var existed = false;
        var pts = (x.points || []).map(function (p) { if (p.id === rec.id) { existed = true; return rec; } return p; });
        return { id: x.id, label: x.label, unit: x.unit, points: existed ? pts : pts.concat([rec]) };
      }); }); });
      setPtOpen(false);
      showToast('Target value ' + (ptCtx && ptCtx.edit ? 'updated' : 'added') + '.');
    }
    function deletePointFromModal(rec) {
      var mid = ptCtx && ptCtx.metricId;
      updateGroups(function (next) { next.forEach(function (g) { g.metrics = g.metrics.map(function (x) { if (x.id !== mid) return x; return { id: x.id, label: x.label, unit: x.unit, points: (x.points || []).filter(function (p) { return p.id !== rec.id; }) }; }); }); });
      setPtOpen(false); showToast('Target value deleted.');
    }

    // 지표 행 드래그(그룹 내 이동/그룹 간 이동/분리) 시작 — 모든 행이 공유하는 단일 콜백.
    function onMetricRowDrag(e) { startMetricDragG(e, commitMetricMove, commitMetricSplit); }
    function onGroupDrag(e) { startGroupDragG(e, commitGroupMove); }

    // Product 헤더 높이 → MTS 밴드 sticky top 정렬(채워진 화면과 동일 공식)
    useEffect(function () {
      var g = document.querySelector('.rm-gantt'); if (!g) return;
      var hd = g.querySelector('.rm-head'); if (hd) g.style.setProperty('--rm-head-h', hd.offsetHeight + 'px');
      // MTS 마커 라벨이 트랙 우측 밖으로 나갈 때만 앵커를 뒤집어(값을 노드 왼쪽으로) 짤림 방지.
      [].slice.call(g.querySelectorAll('.rme-mtrack')).forEach(function (track) {
        var tr = track.getBoundingClientRect();
        [].slice.call(track.querySelectorAll('.rme-mtspt')).forEach(function (mk) {
          var pm = parseFloat(mk.getAttribute('data-pm')) || 0;
          mk.classList.remove('is-edge-r'); mk.style.left = pm + '%'; mk.style.right = '';
          if (mk.getBoundingClientRect().right > tr.right - 2) {
            mk.classList.add('is-edge-r'); mk.style.left = 'auto'; mk.style.right = (100 - pm) + '%';
          }
        });
      });
    }, [targets, groups, collapsed, proc]);

    function openItemSheet(gid) { setItemSheetGid(typeof gid === 'string' ? gid : firstGid); setItemSheetOpen(true); }
    function submitItemEquip(libId) {
      var lib = findLib(libId); if (!lib) return;
      var rec = { id: 'e' + Date.now(), libId: lib.id, name: lib.name, proc: lib.proc };
      updateGroups(function (next) {
        var g = next.filter(function (x) { return x.id === itemSheetGid; })[0] || next[0];
        g.equips = g.equips.concat([{ id: rec.id, libId: rec.libId, name: rec.name, proc: rec.proc, bars: [] }]);
      });
      setItemSheetOpen(false);
      showToast('Equipment ' + rec.name + ' added.');
    }
    function submitItemTech(name) {
      setItemSheetOpen(false);
      todo('Element tech');
    }

    var addItems = [
      { label: 'Target product', onSelect: function () { openTargetForm(); } },
      { label: 'MTS metric', onSelect: function () { openMetaForm(); } },
      { label: 'Equipment', onSelect: function () { openEquipForm(); } },
      { label: 'Item (equipment/element tech)', onSelect: function () { openItemSheet(); } }
    ];
    function addMenu(key) {
      return h(Menu, { key: key, width: 200, items: addItems,
        trigger: h(Button, { variant: 'secondary', iconLeft: 'add', iconRight: 'chevron-down' }, 'Add') });
    }
    // 테이블 뷰: 타임라인 배치가 없는 뷰라 타겟 제품·MTS 지표는 추가 대상에서 제외(아이템만 추가 가능).
    var addItemsTable = [
      { label: 'Item (equipment/element tech)', onSelect: function () { openItemSheet(); } }
    ];
    function addMenuTable(key) {
      return h(Menu, { key: key, width: 200, items: addItemsTable,
        trigger: h(Button, { variant: 'secondary', iconLeft: 'add', iconRight: 'chevron-down' }, 'Add') });
    }

    function procItem(name) { return { label: name, active: name === proc, onSelect: function () { setProc(name); } }; }
    var procItems = [{ groupLabel: 'My processes' }].concat(MY_PROCS.map(procItem))
      .concat([{ separator: true }, { groupLabel: 'Other processes' }]).concat(OTHER_PROCS.map(procItem));

    // 컨트롤 바 — 데이터가 없어도 뷰 전환·검색·필터는 조작 가능(빈 데이터에 맞는 결과만 다르게 보여줌). 크게 보기·내보내기도 활성.
    var util = h('div', { className: 'rm-util' },
      h('div', { className: 'rm-util__left' },
        h('div', { className: 'seg', role: 'tablist' },
          h('button', { className: 'seg-item' + (view === 'timeline' ? ' is-selected' : ''), role: 'tab', type: 'button', onClick: function () { setView('timeline'); } }, ic('roadmap'), 'Timeline'),
          h('button', { className: 'seg-item' + (view === 'table' ? ' is-selected' : ''), role: 'tab', type: 'button', onClick: function () { setView('table'); } }, ic('board'), 'Table')),
        h('span', { className: 'rm-util__div' }),
        h('div', { className: 'rm-util__search' }, h(Input, { value: '', onChange: function () {}, icon: 'search', placeholder: 'Search equipment · element tech' })),
        h(Button, { variant: 'tertiary', iconLeft: 'filter' }, 'Filter')),
      h('div', { className: 'rm-util__right' },
        h('div', { className: 'rm-legend-anchor' },
          h(Tooltip, { label: 'Legend · Help', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'information-circle', 'aria-label': 'Legend · Help', selected: legend, onClick: function () { setLegend(function (v) { return !v; }); } })),
          legend ? h('div', { className: 'rm-legend', role: 'group', 'aria-label': 'Legend' },
            h('div', { className: 'rm-legend__head' },
              h('span', { className: 'rm-legend__title' }, 'Legend'),
              h('span', { className: 'rm-legend__sub' }, 'How to read timeline cards')),
            h('div', { className: 'rm-legend__group' },
              h('span', { className: 'rm-legend__h' }, 'Card color — change type'),
              h('div', { className: 'rm-legend__grid' },
                h('span', { className: 'rm-legend__card is-t-new' }),
                h('span', { className: 'rm-legend__t' }, h('b', null, 'New'), h('span', { className: 'rm-legend__m' }, 'Item to be newly added')),
                h('span', { className: 'rm-legend__card is-t-modify' }),
                h('span', { className: 'rm-legend__t' }, h('b', null, 'Modified'), h('span', { className: 'rm-legend__m' }, 'Item whose spec will change')),
                h('span', { className: 'rm-legend__card is-t-delete' }),
                h('span', { className: 'rm-legend__t' }, h('b', null, 'Deleted'), h('span', { className: 'rm-legend__m' }, 'Excluded from scope')),
                h('span', { className: 'rm-legend__card is-existing' }),
                h('span', { className: 'rm-legend__t' }, h('b', null, 'Existing'), h('span', { className: 'rm-legend__m' }, 'No change')),
                h('span', { className: 'rm-legend__card is-confirmed' }),
                h('span', { className: 'rm-legend__t' }, h('b', null, 'Confirmed'), h('span', { className: 'rm-legend__m' }, 'Shown in gray once completed')))),
            h('div', { className: 'rm-legend__group' },
              h('span', { className: 'rm-legend__h' }, 'Display'),
              h('div', { className: 'rm-legend__marks' },
                h('span', { className: 'rm-item__st is-draft' }, ic('edit', 12), h('span', { className: 'rm-item__stl' }, 'Draft')),
                h('span', { className: 'rm-legend__m' }, 'Temporary, before saving'),
                h('span', { className: 'rm-item__st is-reg' }, ic('status-success', 12), h('span', { className: 'rm-item__stl' }, 'Registered')),
                h('span', { className: 'rm-legend__m' }, 'Saved and confirmed item'),
                h('span', { className: 'rm-legend__line' }),
                h('span', { className: 'rm-legend__t' }, h('b', null, 'Connection'), h('span', { className: 'rm-legend__m' }, 'Element tech → equipment'))))) : null),
        h(Tooltip, { label: 'Fullscreen', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'fullscreen-enter', 'aria-label': 'Fullscreen' })),
        h(Tooltip, { label: 'Export', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'download', 'aria-label': 'Export', onClick: function () { setDlOpen(true); } })),
        view === 'table' ? addMenuTable('util-add') : addMenu('util-add')));

    var allMetrics = groups.reduce(function (a, g) { return a.concat(g.metrics); }, []);
    var allEquips = groups.reduce(function (a, g) { return a.concat(g.equips); }, []);
    var hasTargets = targets.length > 0;
    // 아무 항목도 없을 때만 시작 안내(empty state)를 노출. 하나라도 추가되면 숨긴다.
    var isEmpty = !hasTargets && !allMetrics.length && !allEquips.length;
    var emptyTitle = 'Start your roadmap';
    var emptyDesc = 'Click a target product span on the timeline above, or use the “Add” menu to add a target product, MTS metric, or equipment.';
    // 하단 액션바 집계 — 작성 중인 항목은 모두 신규(수정·삭제는 조회 모드의 변경 상태이므로 0).
    var pointCount = allMetrics.reduce(function (s, m) { return s + ((m.points || []).length); }, 0);
    var barCount = allEquips.reduce(function (s, e) { return s + ((e.bars || []).length); }, 0);
    var newCount = targets.length + allMetrics.length + pointCount + allEquips.length + barCount;
    var usedLibIds = allEquips.map(function (x) { return x.libId; });
    var showGroupGrip = groups.length > 1;   // 그룹 그립은 그룹이 2개 이상일 때만(단일 그룹은 이동 의미 없음)

    return h('div', { className: 'app has-topbar' },
      h(Shell.TopBar, { identity: IDENTITY, avatar: IDENTITY.av, onBrand: goHome }),
      collapsed ? h(Tooltip, { label: 'Expand side menu', position: 'right', className: 'snav-reopen-anchor', style: { display: 'inline-flex' } }, h('button', { className: 'snav-reopen', onClick: function () { setCollapsed(false); document.body.classList.remove('snav-off'); }, 'aria-label': 'Expand side menu' }, ic('sidebar-expand'))) : null,
      h(Shell.ModuleRail, { activeKey: 'roadmap', onSelect: railSelect }),
      h(SideRail, { collapsed: collapsed, proc: proc, onCollapse: function () { setCollapsed(true); document.body.classList.add('snav-off'); } }),
      h('div', { className: 'main' }, h('main', { className: 'scroll' },
        h('div', { className: 'rm-view' },
          h('div', { className: 'rm-title' },
            h(Menu, { align: 'start', width: 240, items: procItems,
              trigger: h('button', { className: 'rm-proc-trigger', type: 'button', 'aria-label': 'Select process' },
                h('span', { className: 'rm-title__lead font-heading-lg' }, proc),
                h('svg', { className: 'i20 rm-proc-caret', 'aria-hidden': 'true' }, h('use', { href: '#i-chevron-down' }))) })),
          h('div', { className: 'rm-tl' },
            util,
            view === 'table'
              ? h('div', { className: 'rm-scroll' },
                  h('div', { className: 'rme-empty rme-empty--table' },
                    h('div', { className: 'rme-empty__plate' },
                      h('div', { className: 'rme-empty__ic', 'aria-hidden': 'true' }, ic('board', 20)),
                      h('h2', null, 'No roadmap items yet'),
                      h('p', null, 'Add target products, MTS metrics, equipment, or element tech on the timeline and they will appear here as a table. This screen lets you add equipment and element tech directly.'),
                      h('div', { className: 'rme-empty__cta' }, addMenuTable('table-empty-add')))))
              : h('div', { className: 'rm-scroll' },
              h('div', { className: 'rm-gantt', 'data-mode': 'edit' },
                h(YearHeader, { targets: targets, onAdd: openTargetForm, onEdit: openEditForm, onRemove: removeTarget, onCommit: commitTarget }),
                groups.map(function (g) {
                  return h('div', { className: 'rm-group', key: g.id, 'data-group': g.id },
                    h(MtsGroupBand, { g: g, showGroupGrip: showGroupGrip, onAddMeta: openMetaForm, onEditMeta: openEditMeta, onAddPoint: openPointForm, onEditPoint: openEditPoint, onRowDrag: onMetricRowDrag, onGroupDrag: onGroupDrag }),
                    h(EquipBodyG, { equips: g.equips, showEmptyAdd: g.metrics.length > 0,
                      onAddEquip: function () { openEquipForm(g.id); }, onEditEquip: openEditEquip,
                      onReorder: function (from, ins) { reorderEquipInGroup(g.id, from, ins); },
                      onAddBar: openBarForm, onEditBar: openEditBar, onCommitBar: commitBar }));
                }),
                isEmpty ? h('div', { className: 'rme-empty' },
                  h('div', { className: 'rme-empty__plate' },
                    h('div', { className: 'rme-empty__ic', 'aria-hidden': 'true' }, ic('roadmap', 20)),
                    h('h2', null, emptyTitle),
                    h('p', null, emptyDesc),
                    h('div', { className: 'rme-empty__cta' }, addMenu('empty-add')))) : null)),
            h('div', { className: 'actionbar is-bleed is-emphasis rm-actionbar' },
              h('div', { className: 'actionbar__inner' },
                h('div', { className: 'actionbar__lead rm-actionbar__state' },
                  h('svg', { className: 'i16' }, h('use', { href: '#i-edit' })),
                  h('span', { className: 'actionbar__lbl' }, 'Edit mode'),
                  h('span', { className: 'actionbar__div' }),
                  h('span', { className: 'rm-actionbar__dday', title: 'Until authoring deadline' }, 'Authoring period: D-12')),
                h('div', { className: 'rm-actionbar__counts' },
                  h(Badge, { variant: 'ghost', tone: 'neutral', className: 'is-emphasis' }, 'Draft ', newCount),
                  h(Badge, { variant: 'ghost', tone: 'primary', className: 'is-emphasis' }, 'Registered ', 0),
                  h('span', { className: 'actionbar__div' }),
                  h(Badge, { variant: 'ghost', tone: 'success', className: 'is-emphasis' }, 'New ', newCount),
                  h(Badge, { variant: 'ghost', tone: 'warning', className: 'is-emphasis' }, 'Modified ', 0),
                  h(Badge, { variant: 'ghost', tone: 'danger', className: 'is-emphasis' }, 'Deleted ', 0)),
                h('div', { className: 'actionbar__actions' },
                  h(Button, { variant: 'primary', disabled: newCount === 0 }, 'Close authoring')))))))),
      h(TargetModal, { open: formOpen, preset: formPreset, edit: editTarget, onClose: function () { setFormOpen(false); }, onSubmit: saveTarget, onDelete: deleteFromModal }),
      h(MtsMetaModal, { open: metaOpen, edit: editMeta, onClose: function () { setMetaOpen(false); }, onSubmit: saveMeta, onDelete: deleteMetricFromModal }),
      h(MtsPointModal, { open: ptOpen, ctx: ptCtx, onClose: function () { setPtOpen(false); }, onSubmit: savePoint, onDelete: deletePointFromModal }),
      h(EquipMetaModal, { open: equipOpen, edit: editEquip, usedLibIds: usedLibIds, onClose: function () { setEquipOpen(false); }, onSubmit: saveEquip, onDelete: deleteEquipFromModal }),
      h(EquipBarModal, { open: barOpen, ctx: barCtx, onClose: function () { setBarOpen(false); }, onSubmit: saveBar, onDelete: deleteBarFromModal }),
      h(Modal, { open: dlOpen, onClose: function () { setDlOpen(false); }, size: 'sm', title: 'Export',
        footer: [h(Button, { key: 'ok', variant: 'secondary', onClick: function () { setDlOpen(false); } }, 'OK')] },
        h('p', { className: 'font-body-md' }, 'No data to export.')),
      h(ItemSheet, { open: itemSheetOpen, usedLibIds: usedLibIds, onClose: function () { setItemSheetOpen(false); }, onSubmitEquip: submitItemEquip, onSubmitTech: submitItemTech }),
      h('div', { className: 'toast' + (toast ? ' is-in' : ''), role: 'status', 'aria-live': 'polite' },
        toast ? h('span', { className: 'toast-icon' }, ic('status-information', 16)) : null,
        h('span', { className: 'toast-msg' }, toast || '')));
  }

  // ── 역할 기반 화면 분기 ──────────────────────────────────────────
  //  · 작성 역할(작성자 = 일반·쓰기/담당/리더 통합) = 이 편집(작성 빈화면 + 작성 중) 에디터.
  //  · 그 외 역할(일반 · 간사 · 전문위원 · 분과장) = 조회 전용 화면(roadmap-app.js).
  var WRITE_ROLES = ['Author', 'Member (Write)', 'Owner', 'Lead'];
  function currentRole() {
    try {
      if (window.ELMRoutes && window.ELMRoutes.currentRole) return window.ELMRoutes.currentRole();
      if (window.ELMDemo && window.ELMDemo.role) return window.ELMDemo.role;
    } catch (e) {}
    return 'Member';
  }
  function isWriteRole() { return WRITE_ROLES.indexOf(currentRole()) >= 0; }
  function modeNow() { return isWriteRole() ? 'write' : 'view'; }

  function writeMount(el) {
    var root = ReactDOM.createRoot(el);
    if (ReactDOM.flushSync) ReactDOM.flushSync(function () { root.render(h(App)); });
    else root.render(h(App));
    return root;
  }

  // 작성 역할 데모 상태 — false: 빈 화면(작성 시작 전, 간이 편집기) / true: 작성 중(샘플=조회 앱을 편집 모드로,
  //  "Equipment 로드맵.html"과 동일한 리치 간트 디자인). 데모 컨트롤에서 토글하고 현재 화면을 재라우팅해 반영한다.
  var _writeSample = (function () { try { var q = (window.ELMSPA && window.ELMSPA.query) ? window.ELMSPA.query() : new URLSearchParams(location.search); return q.get('write') === '1'; } catch (e) { return false; } })();
  function remountRoadmap() { try { window.dispatchEvent(new HashChangeEvent('hashchange')); } catch (e) { if (window.ELMSPA) window.ELMSPA.navigate(location.hash || '#/product-roadmap'); } }
  // 작성 역할 전용 토글(빈 화면 ↔ 작성 중 샘플). 핸들러만 등록; 노출은 spa.js 카탈로그(rmEmpty/rmWriting)가 소유.
  function provideWriteToggles() {
    if (!window.ELMSPA || !window.ELMSPA.demo) return;
    window.ELMSPA.demo.provide('rmEmpty', { selected: function () { return !_writeSample; }, run: function () { if (_writeSample) { _writeSample = false; remountRoadmap(); } } });
    window.ELMSPA.demo.provide('rmWriting', { selected: function () { return _writeSample; }, run: function () { if (!_writeSample) { _writeSample = true; remountRoadmap(); } } });
    // 세부내용 조회/작성 시트 — 작성 중(샘플) 상태를 보장한 뒤 리치 조회 앱의 사이드시트를 연다.
    window.ELMSPA.demo.provide('rmDetailView', { run: function () { ensureSampleThen(function () { window.ELMRoadmapOpenSheet && window.ELMRoadmapOpenSheet('tech', 'view', '요소 기술 C'); }); } });
    window.ELMSPA.demo.provide('rmDetailEdit', { run: function () { ensureSampleThen(function () { window.ELMRoadmapOpenSheet && window.ELMRoadmapOpenSheet('tech', 'edit', '요소 기술 C'); }); } });
  }
  // 작성 중(샘플)이 아니면 먼저 샘플로 전환·재마운트한 뒤, 시트 오픈 훅이 준비되면 fn 실행.
  function ensureSampleThen(fn) {
    if (!_writeSample) { _writeSample = true; remountRoadmap(); }
    var tries = 0;
    (function w() { if (window.ELMRoadmapOpenSheet) { fn(); return; } if (tries++ < 24) setTimeout(w, 120); })();
  }

  var _lastMode = null;
  function dispatchMount(el) {
    _lastMode = modeNow();
    // 조회 전용 역할(일반·간사) → 리치 조회 앱(조회 모드). 작성 토글 없음(카탈로그상 작성자 전용).
    if (_lastMode === 'view') { if (window.ELMRoadmapViewMount) return window.ELMRoadmapViewMount(el); return writeMount(el); }
    // 작성 역할 · 작성 중 → 리치 조회 앱을 편집 모드로(=Equipment 로드맵.html 디자인 그대로).
    if (_writeSample && window.ELMRoadmapViewMount) {
      var root = window.ELMRoadmapViewMount(el);
      provideWriteToggles();
      return root;
    }
    // 작성 역할 · 빈 화면 → 간이 편집기.
    provideWriteToggles();
    return writeMount(el);
  }

  if (window.ELMSPA && window.ELMSPA.register) {
    window.ELMSPA.register('product-roadmap', dispatchMount);
    // 역할 전환 시 화면 재구성은 spa.js setRole이 중앙에서 route()로 처리(조회↔작성 모드 전환 포함).
  } else {
    writeMount(document.getElementById('app'));   // standalone 작성 화면(Process 로드맵 조회 (empty).html)
  }
})();
