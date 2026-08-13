/* Equipment 로드맵 · 개요(전체 Process 조망) — 간사 전용.
   · 목적: Process 15개(데모 10개) 안에서 "간사가 지정한 핵심 설비"만 모아, 차수 진척(차수 상세의 몫)이 아니라
     Product 전체의 개발 궤적(5개년 축)을 한 판에서 조망한다. 편집은 하지 않는다(조회 전용) — 편집은 각 Process 화면에서.
   · 시각 언어는 product-roadmap의 Equipment 레인(.rm-lane/.rm-track/.rm-item)을 그대로 재사용해 일관성을 유지하고,
     data-mode="view"로 두어 기존 CSS가 그립·미니툴바 등 편집 어포던스를 자동으로 숨긴다(신규 컴포넌트 아님).
   · Process 섹션 헤더는 MTS 밴드(.rm-group__mts)의 틴트 배너를 재사용해 "공정" 단위 그룹을 표현한다.
   · "Equipment 지정" 모드(간사만) — 전체 설비를 펼쳐 체크박스로 핵심 여부를 토글. 별도 페이지 없이 이 화면 안에서. */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var Button = E.Button, Checkbox = E.Checkbox, Input = E.Input, Chip = E.Chip, Badge = E.Badge, DataTable = E.DataTable, Modal = E.Modal, Tooltip = E.Tooltip;
  var RM = window.ELMRoadmap || {};
  var OD = window.ELMRoadmapOverviewData || { PROCS: [], EQUIPS: [] };
  var h = React.createElement;
  var useState = React.useState;

  function curRole() {
    try {
      if (window.ELMRoutes && window.ELMRoutes.currentRole) return window.ELMRoutes.currentRole();
      if (window.ELMDemo && window.ELMDemo.role) return window.ELMDemo.role;
    } catch (e) {}
    return null;
  }
  function isClerk() { return curRole() === 'Coordinator'; }
  function ic(name, sz) { return h('svg', { className: 'i' + (sz || 16), 'aria-hidden': 'true' }, h('use', { href: '#i-' + name })); }
  function pct(n) { return RM.pct ? RM.pct(n) : (n / (RM.QN || 20) * 100); }
  var PITCH = 64;

  // 같은 레인 안에서 겹치는 아이템만 아래 행으로 패킹(Equipment 레인과 동일 규칙, 단순화 버전 — 요소기술 없음)
  function packRows(items) {
    var rows = [], rowOf = {};
    items.slice().sort(function (a, b) { return a.start - b.start; }).forEach(function (it) {
      var s = it.start, e = it.start + it.span;
      for (var r = 0; ; r++) {
        rows[r] = rows[r] || [];
        var ok = rows[r].every(function (o) { return s >= o.e || e <= o.s; });
        if (ok) { rows[r].push({ s: s, e: e }); rowOf[it.key] = r; break; }
      }
    });
    return { rowOf: rowOf, maxRow: rows.length - 1 };
  }

  function itemLabel(it) { return it.desc ? (it.title + ' · ' + it.desc) : it.title; }

  function OvItem(it, row, onOpen) {
    var cls = ['rm-item'];
    if (it.look === 'confirmed') cls.push('is-confirmed');
    if (it.look === 'deleted') cls.push('is-deleted');
    if (it.type === 'new') cls.push('is-t-new'); else if (it.type === 'modify') cls.push('is-t-modify'); else if (it.type === 'delete') cls.push('is-t-delete');
    return h('div', {
      className: cls.join(' '), key: it.key,
      style: { left: 'calc(' + pct(it.start) + '% + 3px)', width: 'calc(' + pct(it.span) + '% - 6px)', top: (row * PITCH) + 'px' }
    },
      h('div', { className: 'rm-item__card', onClick: function () { onOpen(it); } },
        h('div', { className: 'rm-item__head' },
          h('div', { className: 'rm-item__t' }, itemLabel(it))),
        it.s ? h('div', { className: 'rm-item__s' }, it.s) : null));
  }

  // ※ rm-track는 rm-row의 두 번째 그리드 자식이어야 라벨열(1열)을 피해 분기열(2열~)에 정확히 앉는다
  //   (형제로 빼면 그리드 컨텍스트를 잃어 아이템이 라벨열까지 침범한다).
  function OvEquipLane(eq, onOpen) {
    var pk = packRows(eq.items);
    var rowKeys = Object.keys(pk.rowOf).map(function (k) { return pk.rowOf[k]; });
    var rowCount = rowKeys.length ? Math.max.apply(null, rowKeys) + 1 : 1;
    var rails = [];
    for (var r = 0; r < rowCount; r++) rails.push(h('div', { className: 'rm-rail', key: 'rail' + r, style: { top: (r * PITCH + 21) + 'px' } }));
    return h('div', { className: 'rm-lane', key: eq.id },
      h('div', { className: 'rm-row rm-lane__row' },
        h('div', { className: 'rm-lab' },
          h('div', { className: 'rm-ov-lab__txt' },
            h('span', { className: 'rm-ov-lab__proc font-label-xs' }, eq.proc),
            h('span', { className: 'rm-lab__t' }, eq.label))),
        h('div', { className: 'rm-track', style: { minHeight: (Math.max(1, rowCount) * PITCH) + 'px' } },
          rails,
          eq.items.map(function (it) { return OvItem(it, pk.rowOf[it.key], onOpen); }))));
  }

  function ProcSection(props) {
    var equips = props.equips;
    return h('div', { className: 'rm-group', key: props.proc },
      h('div', { className: 'rm-group__body' }, equips.map(function (eq) { return OvEquipLane(eq, props.onOpen); })));
  }

  // 핵심 Equipment 지정 — 모달에서 공정별 전체 설비를 나열해 체크. 취소 시 변경 폐기(draft), 저장 시에만 반영.
  function PickModal(props) {
    if (!props.open) return null;
    var ids = OD.EQUIPS.map(function (eq) { return eq.id; });
    var allOn = ids.length > 0 && ids.every(function (id) { return props.draft[id]; });
    function toggleAll() { var v = !allOn; ids.forEach(function (id) { props.onToggle(id, v); }); }
    return h(Modal, { open: true, onClose: props.onCancel, size: 'sm', title: 'Designate core equipment',
        footerLeft: h(Button, { variant: 'ghost', onClick: toggleAll }, allOn ? 'Deselect all' : 'Select all'),
        footer: [h(Button, { key: 'c', variant: 'ghost', onClick: props.onCancel }, 'Cancel'), h(Button, { key: 's', variant: 'secondary', onClick: props.onSave }, 'Save')] },
      h('div', { className: 'rm-ov-pick' }, OD.PROCS.map(function (p) {
        var eqs = OD.EQUIPS.filter(function (eq) { return eq.proc === p; });
        return h('div', { className: 'rm-ov-pick__sec', key: p },
          h('div', { className: 'rm-ov-pick__h font-label-sm is-emphasis' }, p),
          eqs.map(function (eq) {
            return h('label', { className: 'rm-ov-pick__row', key: eq.id },
              h(Checkbox, { checked: !!props.draft[eq.id], onChange: function (v) { props.onToggle(eq.id, v); } }),
              h('span', { className: 'rm-ov-pick__nm' }, eq.label));
          }));
      })));
  }

  function OvHeader() {
    return h('div', { className: 'rm-head' },
      h('div', { className: 'rm-head__lab', style: { gridRow: '1 / span 1' } },
        h('span', { className: 'rm-head__nm' }, 'All Processes')),
      (RM.YEARS || []).map(function (y, yi) {
        return h('div', { className: 'rm-year' + (yi === 0 ? ' rm-year--first' : ''), key: y, style: { gridColumn: (2 + yi * 4) + ' / span 4', gridRow: 1 } },
          h('div', { className: 'rm-year__y' }, y),
          h('div', { className: 'rm-year__qs' }, ['1Q', '2Q', '3Q', '4Q'].map(function (q) { return h('span', { className: 'rm-year__q', key: q }, q); })));
      }));
  }

  // 타임라인/테이블 전환 세그먼트 — Process 로드맵 화면과 동일 마크업(공용 컴포넌트 재사용, 재정의 아님)
  function TabSeg(tab, setTab) {
    return h('div', { className: 'seg', role: 'tablist' },
      h('button', { className: 'seg-item' + (tab === 'timeline' ? ' is-selected' : ''), role: 'tab', onClick: function () { setTab('timeline'); } }, ic('roadmap'), 'Timeline'),
      h('button', { className: 'seg-item' + (tab === 'table' ? ' is-selected' : ''), role: 'tab', onClick: function () { setTab('table'); } }, ic('board'), 'Table'));
  }
  function changeBadge(type) {
    if (!type) return h('span', { style: { color: 'var(--text-gray-subtlest)' } }, 'Existing');
    var map = { 'new': ['success', 'New'], 'modify': ['warning', 'Modified'], 'delete': ['danger', 'Deleted'] };
    var m = map[type]; if (!m) return null;
    return h(Badge, { tone: m[0] }, m[1]);
  }

  function OverviewView(props) {
    var vv = useState(0), bump = function () { vv[1](function (v) { return v + 1; }); };
    var pk = useState({ open: false, draft: {} }), pick = pk[0], setPick = pk[1];
    var tv = useState('timeline'), tab = tv[0], setTab = tv[1];
    var qq = useState(''), q = qq[0], setQ = qq[1];
    var fo = useState(false), filtOpen = fo[0], setFiltOpen = fo[1];
    var pf = useState([]), procFilter = pf[0], setProcFilter = pf[1];
    var lg = useState(false), legend = lg[0], setLegend = lg[1];
    var sh = useState({ open: false, title: '' }), sheet = sh[0], setSheet = sh[1];
    function openItem(it) { setSheet({ open: true, title: itemLabel(it) }); }
    var procs = OD.PROCS;
    function openPick() {
      var draft = {}; OD.EQUIPS.forEach(function (eq) { draft[eq.id] = !!eq.picked; });
      setPick({ open: true, draft: draft });
    }
    function toggleDraft(id, v) { setPick(function (p) { var d = Object.assign({}, p.draft); d[id] = v; return { open: p.open, draft: d }; }); }
    function savePick() { OD.EQUIPS.forEach(function (eq) { eq.picked = !!pick.draft[eq.id]; }); setPick({ open: false, draft: {} }); bump(); }
    function cancelPick() { setPick({ open: false, draft: {} }); }
    function toggleProcFilter(p) { setProcFilter(function (arr) { return arr.indexOf(p) >= 0 ? arr.filter(function (x) { return x !== p; }) : arr.concat(p); }); }
    function equipsFor(p) {
      return OD.EQUIPS.filter(function (eq) {
        if (eq.proc !== p || !eq.picked) return false;
        if (q && eq.label.toLowerCase().indexOf(q.toLowerCase()) < 0) return false;
        return true;
      });
    }
    var visible = procs.filter(function (p) { return (!procFilter.length || procFilter.indexOf(p) >= 0) && equipsFor(p).length > 0; });
    var chips = procFilter.map(function (p) { return { k: p, label: 'Process: ' + p, clear: function () { toggleProcFilter(p); } }; });
    var clerk = isClerk();
    var tblRows = [];
    visible.forEach(function (p) {
      equipsFor(p).forEach(function (eq) {
        eq.items.forEach(function (it) {
          tblRows.push({ key: eq.id + '-' + it.key, proc: p, equip: eq.label, title: itemLabel(it), type: it.type, s: it.s, raw: it });
        });
      });
    });
    return h('div', { className: 'rm-tl rm-ov' },
      h('div', { className: 'rm-util' },
        h('div', { className: 'rm-util__left' },
          TabSeg(tab, setTab),
          h('div', { className: 'rm-util__search' }, h(Input, { value: q, onChange: setQ, icon: 'search', placeholder: 'Search equipment' })),
          h('div', { className: 'rm-pop-wrap' },
            h(Button, { variant: 'tertiary', iconLeft: 'filter', selected: filtOpen, onClick: function () { setFiltOpen(!filtOpen); } },
              'Filter', chips.length ? h('span', { className: 'nbdg', style: { marginLeft: 6 } }, chips.length) : null),
            filtOpen ? h('div', { className: 'rm-pop rm-pop--left' },
              h('div', { className: 'rm-pop__sec' },
                h('div', { className: 'rm-pop__h' }, 'Process'),
                h('div', { className: 'rm-pop__opts' }, procs.map(function (p) {
                  return h(Chip, { key: p, selected: procFilter.indexOf(p) >= 0, onClick: function () { toggleProcFilter(p); } }, p);
                }))),
              h('div', { className: 'rm-pop__foot' },
                h(Button, { variant: 'ghost', size: 'sm', iconLeft: 'refresh', onClick: function () { setProcFilter([]); } }, 'Reset'),
                h(Button, { variant: 'primary', size: 'sm', onClick: function () { setFiltOpen(false); } }, 'Apply'))) : null),
          chips.length ? h('div', { className: 'rm-chips' }, chips.map(function (c) {
            return h(Chip, { key: c.k, type: 'removable', onRemove: c.clear }, c.label);
          })) : null),
        h('div', { className: 'rm-util__right' },
          clerk ? h(Tooltip, { label: 'Designate equipment', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'setting', 'aria-label': 'Designate equipment', onClick: openPick })) : null,
          h('div', { className: 'rm-legend-anchor' },
            h(Tooltip, { label: 'Legend · Help', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'status-information', 'aria-label': 'Legend · Help', selected: legend, onClick: function () { setLegend(function (v) { return !v; }); } })),
            legend ? h('div', { className: 'rm-legend', role: 'group', 'aria-label': 'Legend' },
              h('div', { className: 'rm-legend__group' },
                h('span', { className: 'rm-legend__h' }, 'Card color meaning'),
                h('div', { className: 'rm-legend__grid' },
                  h('span', { className: 'rm-legend__card is-t-new' }), h('div', { className: 'rm-legend__t' }, h('b', null, 'New'), h('span', { className: 'rm-legend__m' }, 'Change type · green')),
                  h('span', { className: 'rm-legend__card is-t-modify' }), h('div', { className: 'rm-legend__t' }, h('b', null, 'Modified'), h('span', { className: 'rm-legend__m' }, 'Change type · orange')),
                  h('span', { className: 'rm-legend__card is-t-delete' }), h('div', { className: 'rm-legend__t' }, h('b', null, 'Deleted'), h('span', { className: 'rm-legend__m' }, 'Change type · red (strikethrough)')),
                  h('span', { className: 'rm-legend__card' }), h('div', { className: 'rm-legend__t' }, h('b', null, 'Existing'), h('span', { className: 'rm-legend__m' }, 'No change')),
                  h('span', { className: 'rm-legend__card is-confirmed' }), h('div', { className: 'rm-legend__t' }, h('b', null, 'Confirmed'), h('span', { className: 'rm-legend__m' }, 'Completed · shown in gray'))))) : null),
          h(Tooltip, { label: 'Fullscreen', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'fullscreen-enter', 'aria-label': 'Fullscreen' })),
          h(Tooltip, { label: 'Export', position: 'bottom' }, h(Button, { variant: 'ghost', iconOnly: 'download', 'aria-label': 'Export' }))),
        filtOpen ? h('div', { className: 'rm-scrim', onClick: function () { setFiltOpen(false); } }) : null),
      tab === 'timeline'
        ? h('div', { className: 'rm-scroll' },
            h('div', { className: 'rm-gantt', 'data-mode': 'view' },
              h(OvHeader, null),
              visible.length
                ? visible.map(function (p) {
                    return h(ProcSection, { key: p, proc: p, equips: equipsFor(p), onOpen: openItem });
                  })
                : h('div', { className: 'rm-ov-empty' },
                    h('div', { className: 'rm-ov-empty__t' }, 'No core equipment designated yet.'),
                    clerk ? h('div', { className: 'rm-ov-empty__d' }, 'Use the equipment icon in the top right to select core equipment per process.') : null)))
        : h('div', { className: 'rm-tbl-wrap' },
            h(DataTable, { columns: [
              { key: 'proc', header: 'Process', width: 110, render: function (r) { return r.proc; } },
              { key: 'equip', header: 'Equipment', width: 200, render: function (r) { return r.equip; } },
              { key: 'title', header: 'Item', width: 220, render: function (r) { return h('span', { className: 'rm-ov-tbl-title', onClick: function () { openItem(r.raw); } }, r.title); } },
              { key: 'type', header: 'Change type', width: 110, render: function (r) { return changeBadge(r.type); } },
              { key: 's', header: 'KPI', width: 160, render: function (r) { return r.s || '-'; } }
            ], rows: tblRows, rowKey: function (r) { return r.key; } })),
      h(PickModal, { open: pick.open, draft: pick.draft, onToggle: toggleDraft, onSave: savePick, onCancel: cancelPick }),
      window.ELMRoadmapSheets && window.ELMRoadmapSheets.RoadmapSheet
        ? h(window.ELMRoadmapSheets.RoadmapSheet, { open: sheet.open, kind: 'equip', mode: 'view', title: sheet.title, onClose: function () { setSheet({ open: false, title: '' }); } })
        : null);
  }

  window.ELMRoadmapOverview = { View: OverviewView };
})();
