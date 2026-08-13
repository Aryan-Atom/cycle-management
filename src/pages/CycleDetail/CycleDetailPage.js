/* 차수 상세 (간사) — EDS React 프리미티브로 재작성.
   · 라우팅·데모는 기존 인프라(routes.js·demo.js·cycles-data.js) 재사용.
   · 프리미티브: GNB · Tabs · SectionMessage · Modal · Menu · DataTable · SideSheet · DatePicker · Select · Tag · Textarea · Input · Badge · Button · Icon.
   · 비주얼: 기존 proto/operator-cycle-detail.css 그대로(스테퍼·게이트·Process 아코디언·이력 타임라인 등 고유 UI). */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var GNB = E.GNB, Tabs = E.Tabs, SectionMessage = E.SectionMessage, Modal = E.Modal, Menu = E.Menu,
      DataTable = E.DataTable, SideSheet = E.SideSheet, DatePicker = E.DatePicker, Calendar = E.Calendar, Select = E.Select,
      Breadcrumb = E.Breadcrumb,
      Tag = E.Tag, Textarea = E.Textarea, Input = E.Input, Badge = E.Badge, Button = E.Button, Icon = E.Icon, Chip = E.Chip, Checkbox = E.Checkbox, Tooltip = E.Tooltip;
  var h = React.createElement;
  var useState = React.useState, useEffect = React.useEffect, useRef = React.useRef, useCallback = React.useCallback;
  function R() { return window.ELMRoutes; }
  function href(p) { return R() ? R().href(p) : p; }
  function delayNav(p) { var u = href(p); setTimeout(function () { location.href = u; }, 80); }

  // ── 데이터: Process → 타입 → 아이템 (15개 공정) ──
  var RAW = [
    ['Process A-1', [['자동 권선기 #3','신규',1],['권선 장력 제어기','수정',1],['보빈 공급 유닛','수정',0]], [['권선 패턴 알고리즘','신규',1],['장력 프로파일 최적화','수정',1]]],
    ['Process A-2', [['코어 프레스 #2','수정',0],['구형 성형기','제외',1]], [['자성분말 배합비','신규',0]]],
    ['Process A-3', [['단자 도금 라인','신규',1],['트리밍 프레스','신규',1]], [['도금 두께 사양','수정',1]]],
    ['Process A-4', [['사출 몰딩기 #5','수정',0]], [['에폭시 충전 조건','신규',0],['경화 온도 프로파일','수정',0]]],
    ['Process A-5', [['연속 도금 라인','수정',1],['수세 설비','수정',1]], [['도금액 조성','수정',1]]],
    ['Process A-6', [['다이싱 쏘','신규',1],['세정기','수정',1]], [['절단 속도 조건','신규',1]]],
    ['Process A-7', [['성형 프레스 #7','신규',0],['분급기','수정',0]], [['입도 분포 사양','신규',0]]],
    ['Process A-8', [['소성로 #3','수정',1]], [['소성 프로파일','수정',1]]],
    ['Process A-9', [['진공 함침 설비','신규',0]], [['함침 수지 사양','수정',0]]],
    ['Process A-10', [['비전 검사기','신규',1]], [['합부 판정 기준','수정',1]]],
    ['Process A-11', [['LCR 미터','신규',1],['자동 핸들러','수정',0]], [['측정 조건 사양','수정',1]]],
    ['Process A-12', [['레이저 마커','수정',1]], [['마킹 규격','신규',1]]],
    ['Process A-13', [['테이핑기 #2','수정',0]], [['캐리어 테이프 사양','수정',0]]],
    ['Process A-14', [['자동 포장기','신규',1]], [['포장 사양','수정',1]]],
    ['Process A-15', [['항온항습조','신규',1],['열충격 시험기','수정',0]], [['시험 조건 사양','신규',0]]]
  ];
  // 공정별 담당자(리더) — 독려 메일 수신 단위. 조직도 인원(PEOPLE 비-x)에서 배정.
  var PROC_LEAD = [
    '강도현 프로', '김도윤 프로', '박민수 프로', '오지호 프로', '장하늘 프로',
    '서주원 프로', '권나래 프로', '조민지 프로', '한지민 프로', '임재현 프로',
    '최선호 프로', '신우진 프로', '윤서준 프로', '강도현 프로', '한지민 프로'
  ];
  function buildProc() {
    return RAW.map(function (r, i) {
      return { name: r[0], lead: PROC_LEAD[i] || '이간사 프로', sets: [
        { type: '설비', items: (r[1] || []).map(function (it) { return { name: it[0], kind: it[1], done: !!it[2] }; }) },
        { type: '요소기술', items: (r[2] || []).map(function (it) { return { name: it[0], kind: it[1], done: !!it[2] }; }) }
      ] };
    });
  }

  var STAGES = ['Created', 'Authoring', 'Closing', 'Review', 'Approval', 'Deployed'];
  // 공정별 현황 필터 차원 — 공통 필터 패턴(Chip 토글 + 전체)으로 렌더. 항목만 화면별로 다름.
  var FGROUPS = [
    { key: 'status', label: '상태', opts: ['Drafting', 'Completed'] },
    { key: 'kind', label: 'Type', opts: ['신규', '수정', '제외'] },
    { key: 'type', label: 'Category', opts: ['설비', '요소기술'] },
    { key: 'pstatus', label: '상태', opts: ['In Progress', 'Closing'] }
  ];
  var WF_PLAN0 = ['2026.02.24', '2026.06.12', '2026.06.17', '2026.06.24', '2026.06.30', '2026.07.07'];
  var TODAY = (window.ELMCycles && window.ELMCycles.TODAY) || '2026.06.21';  // SSOT 단일 기준일
  var DP_TODAY = TODAY;

  var PEOPLE = [
    { n: '정우성 프로', t: 'Section Chief', o: 'Equipment Development Team' }, { n: '신우진 프로', t: 'Advisor', o: 'Process Technology Team' },
    { n: '최선호 프로', t: 'Advisor', o: 'Equipment Development Team' }, { n: '윤서준 프로', t: 'Group Lead', o: 'Equipment Development Team' },
    { n: '이간사 프로', t: 'Part Leader', o: 'Equipment Development Team' }, { n: '강도현 프로', t: 'Part Leader', o: 'Equipment Development Team' },
    { n: '김도윤 프로', t: 'Team Lead', o: 'Equipment Development Team' }, { n: '박민수 프로', t: 'Team Lead', o: 'Equipment Development Team' },
    { n: '오지호 프로', t: 'Team Lead', o: 'Process Technology Team' }, { n: '한지민 프로', t: 'Part Leader', o: 'Quality Assurance Team' },
    { n: '임재현 프로', t: 'Team Lead', o: 'Quality Assurance Team' }, { n: '장하늘 프로', t: '', o: 'Equipment Development Team' },
    { n: '서주원 프로', t: '', o: 'Process Technology Team' }, { n: '권나래 프로', t: '', o: 'Quality Assurance Team' },
    { n: '조민지 프로', t: '', o: 'Equipment Development Team' },
    { n: '박성호 프로', t: '', o: 'Equipment Development Team' }, { n: '정민아 프로', t: '', o: 'Equipment Development Team' },
    // 조직도 외 디렉터리 — 수신/참조에 추가로 넣을 수 있는 인원(기본 수신에는 미포함)
    { n: '남기훈 프로', t: 'Team Lead', o: 'Production Technology Team', x: true }, { n: '배수아 프로', t: 'Part Leader', o: 'Production Technology Team', x: true },
    { n: '문재원 프로', t: 'Advisor', o: 'Quality Assurance Team', x: true }, { n: '유하은 프로', t: '', o: 'Process Technology Team', x: true },
    { n: '정해린 프로', t: 'Team Lead', o: 'Equipment Operations Team', x: true }
  ];
  function personLine(shortName) { var p = PEOPLE.filter(function (x) { return x.n.indexOf(shortName) === 0; })[0]; return p ? (p.t ? (p.n + ' ' + p.t + ' / ' + p.o) : (p.n + ' / ' + p.o)) : shortName; }
  var TO_DEFAULT = PEOPLE.filter(function (p) { return !p.x; }).map(function (p) { return p.n; });   // 수신 기본 = 조직도 전원(분과장·전문위원·리더·담당). 디렉터리 외 인원(x)은 추가 버튼으로 넣을 수 있음
  var ATT_DEFAULT = ['이간사 프로', '정우성 프로', '신우진 프로', '최선호 프로'];
  // 결재선 기본값 — 승인자=분과장, 통보=조직도 전원(분과장 제외). 나머지는 직접 추가.
  var APPROVER_DEFAULT = PEOPLE.filter(function (p) { return p.t === 'Section Chief'; }).map(function (p) { return p.n; });
  var NOTIFY_DEFAULT = PEOPLE.filter(function (p) { return !p.x && p.t !== 'Section Chief'; }).map(function (p) { return p.n; });
  function personByName(n) { for (var i = 0; i < PEOPLE.length; i++) if (PEOPLE[i].n === n) return PEOPLE[i]; return null; }
  function metaOf(p) { return p.t ? (p.t + ' / ' + p.o) : p.o; }

  // ── 날짜 helpers ──
  function parseD(s) { if (!s) return null; var m = String(s).split('.'); return new Date(+m[0], +m[1] - 1, +m[2]); }
  function fmtD(d) { return d.getFullYear() + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + ('0' + d.getDate()).slice(-2); }
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function dpWeekday(s) { var d = parseD(s); return d ? WD[d.getDay()] : ''; }
  function nowTime() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function planDates(start, end, deploy) {
    var a = parseD(start), b = parseD(end); if (!a || !b) return ['', '', '', '', '', ''];
    var D = 86400000, dp = parseD(deploy);
    return [fmtD(new Date(a - 7 * D)), fmtD(b), fmtD(new Date(+b + 3 * D)), fmtD(new Date(+b + 8 * D)), fmtD(new Date(+b + 13 * D)), dp ? fmtD(dp) : fmtD(new Date(+b + 17 * D))];
  }
  function ddayInfo(plan) {
    var p = parseD(plan), t = parseD(TODAY); if (!p || !t) return null;
    var diff = Math.round((p - t) / 86400000);
    if (diff > 0) return { txt: 'D-' + diff, over: false };
    if (diff === 0) return { txt: 'D-DAY', over: false };
    return { txt: 'D+' + (-diff), over: true };
  }

  // ── 집계 ──
  function tally(items) { var t = { total: items.length, done: 0, wip: 0, 신규: 0, 수정: 0, 제외: 0 }; items.forEach(function (it) { if (it.done) t.done++; else t.wip++; t[it.kind]++; }); return t; }
  function procItems(p) { var a = []; p.sets.forEach(function (s) { a = a.concat(s.items); }); return a; }
  function procTally(p) { return tally(procItems(p)); }
  function overall(proc) { var a = []; proc.forEach(function (p) { a = a.concat(procItems(p)); }); return tally(a); }
  function pct(t) { return t.total ? Math.round(t.done / t.total * 100) : 0; }
  function kindStats(p) { var k = { 신규: { done: 0, total: 0 }, 수정: { done: 0, total: 0 }, 제외: { done: 0, total: 0 } }; p.sets.forEach(function (s) { s.items.forEach(function (it) { k[it.kind].total++; if (it.done) k[it.kind].done++; }); }); return k; }

  function deriveProc(proc, rate, scatter) {
    var items = []; proc.forEach(function (p) { p.sets.forEach(function (s) { s.items.forEach(function (it) { items.push(it); }); }); });
    var target = Math.round(items.length * (rate || 0) / 100);
    if (scatter) {
      var order = items.map(function (_, i) { return i; }).sort(function (a, b) { return ((a * 2654435761) % 10007) - ((b * 2654435761) % 10007); });
      var done = {}; for (var k = 0; k < target; k++) done[order[k]] = true;
      items.forEach(function (it, i) { it.done = !!done[i]; });
    } else { items.forEach(function (it, i) { it.done = i < target; }); }
  }

  // ── 공지 본문 생성 ──
  function reviewBody(name, procN, total, dateStr, timeStr, place) {
    var wd = dpWeekday(dateStr), when = (dateStr || '') + (wd ? ' (' + wd + ')' : '') + (timeStr ? ' ' + timeStr : '');
    return '[' + name + ' Equipment Roadmap] Review meeting notice\n\nHello. ' + name + ' roadmap authoring has closed; the review meeting will proceed as follows.\n\n· Date/time: ' + when + '\n· Location: ' + place + '\n· Scope: total ' + procN + ' processes / authored items ' + total + ' items\n\nPlease review beforehand and share any comments ahead of the meeting. Thank you.';
  }
  function scheduleBody(name, procN, total, start, end) {
    var ws = dpWeekday(start), we = dpWeekday(end);
    return '[' + name + ' Equipment Roadmap] Authoring schedule notice\n\nHello. ' + name + ' roadmap authoring will proceed on the following schedule.\n\n· Start: ' + (start || '') + (ws ? ' (' + ws + ')' : '') + '\n· Deadline: ' + (end || '') + (we ? ' (' + we + ')' : '') + '\n· Scope: total ' + procN + ' processes / authored items ' + total + ' items\n\nPlease complete authoring by the deadline. Thank you.';
  }
  function closeBody(name, procN, t, end) {
    return '[' + name + ' Equipment Roadmap] Authoring closed notice\n\nHello. ' + name + ' roadmap authoring has closed.\n\n· Deadline: ' + (end || '') + '\n· Result: total ' + procN + ' processes / authored items ' + t.total + ' items (completed ' + t.done + ' items)\n\nThe review meeting schedule will be announced separately. Thank you for your cooperation.';
  }
  function timeOptions() { var o = []; for (var hh = 8; hh <= 20; hh++) for (var mm = 0; mm < 60; mm += 30) { if (hh === 20 && mm > 0) break; var t = ('0' + hh).slice(-2) + ':' + ('0' + mm).slice(-2); o.push(t); } return o; }

  // ── 초기 레코드 ──
  function initRecord() {
    var rec = { name: '2026년 상반기 정기수립', product: 'Product A', no: 8, clerk: 'Lee Ganza', start: '2026.03.02', end: '2026.07.03', stage: 'In Progress', rate: 61, canon: true };
    if (!window.ELMCycles) return rec;
    var cid, qStage;
    try { var q = ((window.ELMSPA && window.ELMSPA.query) ? window.ELMSPA.query() : new URLSearchParams(location.search)); cid = q.get('c'); qStage = q.get('stage'); } catch (e) {}
    var CANON = 'Product A-8';
    var c = (cid && window.ELMCycles.get(cid)) || window.ELMCycles.get(CANON);
    if (!c) return rec;
    var out = { name: c.name, product: c.product, no: c.no, clerk: c.clerk, start: c.start || '', end: c.end || '', deploy: c.deploy || '', stage: c.stage, rate: c.rate, created: c.created || '', canon: window.ELMCycles.id(c) === CANON, idx: window.ELMCycles.stageIdxOf(c) };
    // 가이드/맵 점프 — stage 파라미터(0~5)로 임의 단계에서 상세를 연다(데모용). 일정이 없으면 오늘 기준으로 합성.
    if (qStage != null && qStage !== '') {
      var si = Math.max(0, Math.min(5, parseInt(qStage, 10) || 0));
      if (!out.start || !out.end) { var t = parseD(TODAY) || new Date(), D = 86400000; out.start = fmtD(new Date(+t + 3 * D)); out.end = fmtD(new Date(+t + 17 * D)); out.deploy = fmtD(new Date(+t + 34 * D)); }
      out.rate = si <= 1 ? 0 : 100;   // 작성 단계 진입 직후(공지 발송 시점) = 항상 0% 시작. 65%/100%는 데모 가이드 액션(cdWriting/cdDone)으로 별도 시연.
      out.idx = si; out.canon = false;   // 합성 단계 — 작성률·계획일 파생이 idx/rate를 따르게
    }
    return out;
  }

  // ════════════════════════════════════════════════════════════
  var REC, CYCLE_NAME, INIT_IDX;
  function recompute() {
    REC = initRecord();
    CYCLE_NAME = REC.product + ' ' + REC.no + '차';
    INIT_IDX = REC.idx != null ? REC.idx : (window.ELMCycles ? window.ELMCycles.stageIdxOf(REC) : 1);
  }
  recompute();

  function seedHistory() {
    if (REC.canon) {
      return [
        { kind: 'plan', label: '작성 마감일', oldV: '2026.06.17', newV: '2026.07.03', at: '2026.06.05', t: '14:32', who: 'Lee Ganza', role: 'Coordinator', reason: 'Process 8건 추가 검토 필요로 마감 조정' },
        { kind: 'plan', label: '작성 마감일', oldV: '2026.06.10', newV: '2026.06.17', at: '2026.05.20', t: '09:15', who: 'Park Minsu', role: 'Team Lead', reason: '설비개발팀 인력 재배치 일정 반영' },
        { kind: 'plan', label: '작성 시작일', oldV: '2026.02.16', newV: '2026.02.23', at: '2026.02.24', t: '11:05', who: '시스템', sys: true, reason: '착수 승인 지연으로 시작일 자동 보정' },
        { kind: 'stage', from: 'Created', to: 'Authoring', actual: '2026.02.25', plan: '2026.02.23', v: 2, at: '2026.02.25', t: '16:40', who: 'Lee Ganza', role: 'Coordinator', reason: '초기 Process 목록 확정이 이틀 지연됨' }
      ];
    }
    var pd = planDates(REC.start, REC.end, REC.deploy), hs = [];
    for (var s = 0; s < INIT_IDX; s++) { var ad = pd[s] || TODAY; hs.unshift({ kind: 'stage', from: STAGES[s], to: STAGES[s + 1], actual: ad, plan: pd[s], v: 0, at: ad, t: '09:00', who: REC.clerk || 'Lee Ganza' }); }
    return hs;
  }
  function seedActual() {
    var a = [null, null, null, null, null, null];
    if (REC.canon) { a[0] = '2026.02.25'; }
    else { var pd = planDates(REC.start, REC.end, REC.deploy); for (var s = 0; s < INIT_IDX; s++) a[s] = pd[s] || TODAY; }
    a[0] = a[0] || REC.created || TODAY;   // 생성 단계 실적 = 차수 생성일(생성 직후 상세 진입 시 자동 표기)
    return a;
  }

  // 사이드 내비는 전역 공통 Shell.SideRail(module:'roadmap')로 통합됨.
  function Rail(props) {
    return h(window.ELMShell.ModuleRail, { activeKey: props.navKey || 'roadmap',
      onSelect: function (k) { if (k === 'home') { props.onNav('home'); delayNav('ELM home.html'); } } });
  }

  // 일정 팝오버 앵커 — 노드 아래에 position:fixed로 띄워 스텝 레일의 overflow(가로 스크롤) 클리핑을 벗어난다.
  //  DOM은 .cd-wf__item 안에 그대로 두어 외부클릭 닫기(closest('.cd-wf__item'))·이벤트 버블링을 유지.
  function WfPop(props) {
    var ref = useRef(null);
    React.useLayoutEffect(function () {
      var el = ref.current; if (!el) return;
      function place() {
        var anchor = document.querySelector('.cd-wf .cd-wf__nodebtn[data-wfidx="' + props.idx + '"]');
        if (!anchor) return;
        var node = anchor.querySelector('.cd-wf__node');
        var nr = (node || anchor).getBoundingClientRect();
        var a = anchor.getBoundingClientRect();
        var m = 8;
        // 가로: 노드 중심에 맞추되, translateX(-50%) 기준 박스가 뷰포트 안에 머물도록 중심을 clamp
        var half = (el.offsetWidth || 252) / 2;
        var cx = nr.left + nr.width / 2;
        cx = Math.max(half + m, Math.min(window.innerWidth - half - m, cx));
        el.style.left = Math.round(cx) + 'px';
        // 세로: 노드 아래가 기본, 아래 공간 부족하면 위로 뒤집기(그래도 안 되면 clamp)
        var popH = el.offsetHeight || 140;
        var top = a.bottom + 8;
        if (top + popH > window.innerHeight - m) {
          var up = a.top - popH - 8;
          top = (up >= m) ? up : Math.max(m, window.innerHeight - popH - m);
        }
        el.style.top = Math.round(top) + 'px';
      }
      place();
      var sc = document.querySelector('.scroll');
      var rail = document.querySelector('.cd-wf__steps');
      window.addEventListener('resize', place);
      if (sc) sc.addEventListener('scroll', place, { passive: true });
      if (rail) rail.addEventListener('scroll', place, { passive: true });
      return function () {
        window.removeEventListener('resize', place);
        if (sc) sc.removeEventListener('scroll', place);
        if (rail) rail.removeEventListener('scroll', place);
      };
    });
    return h('div', { ref: ref, className: 'cd-wf__pop' + (props.wide ? ' cd-wf__pop--wide' : '') + (props.narrow ? ' cd-wf__pop--narrow' : ''), onClick: function (e) { e.stopPropagation(); } }, props.children);
  }

  // ── 워크플로 스테퍼 ──
  // 읽기 전용 상태 바 + 현재 단계 인라인 트리거. 노드별로 상황에 맞는 한 값만(완료=실적일 · 현재=계획일+D-day · 미래=계획일).
  function Stepper(props) {
    var idx = props.idx, plans = props.plans, actual = props.actual;
    var readOnly = props.readOnly, openNode = props.openNode, curCta = props.curCta;
    return h('div', { className: 'cd-wf' + (readOnly ? ' is-readonly' : ''), 'aria-label': 'Workflow stage' },
      h('div', { className: 'cd-wf__head' },
        props.rounds ? props.rounds : h('span', { className: 'cd-wf__head-sp' }),
        h('div', { className: 'cd-wf__legend', 'aria-hidden': 'true' },
          h('span', { className: 'cd-wf__lg is-plan font-label-xs' }, h('i', null), 'Planned completion date'),
          h('span', { className: 'cd-wf__lg is-actual font-label-xs' }, h('i', null), 'Actual completion date'))),
      h('div', { className: 'cd-wf__steps' },
        h('div', { className: 'cd-wf__step' },
          STAGES.map(function (st, i) {
            var skip = props.reviewedSkip && i === 3;
            var lastIdx = STAGES.length - 1;
            var done = (i < idx && !skip) || (i === lastIdx && i === idx && props.deployed);
            var current = i === idx && !done;
            var plan = plans[i] || '', act = actual[i] || '';

            // 단일 값(가운데) + 노드 배지(D-day / 지연). 색상으로 계획(검정)·실적(브랜드) 구분.
            var valTxt, valCls = 'cd-wf__val font-label-sm', chip = null;
            if (skip) { valTxt = 'Skipped'; valCls += ' is-none'; }
            else if (i === 0) { valTxt = act || plan || 'Not set'; valCls += (act || plan) ? ' is-actual' : ' is-none'; }   // 생성 단계 = 생성일(실적) 고정 표시
            else if (done) {
              var a = act || plan; valTxt = a || '—'; valCls += a ? ' is-actual' : ' is-none';
            } else if (current) {
              if (i >= 1 && plan) { valTxt = plan; if (idx < 5 && !readOnly) { var dd = ddayInfo(plan); if (dd) chip = h('span', { className: 'bdg bdg-default ' + (dd.over ? 'danger' : 'primary') + ' font-label-sm cd-wf__pin' }, dd.txt); } }
              else { valTxt = plan || 'Not set'; valCls += ' is-none'; }
            } else { valTxt = plan || 'Not set'; valCls += plan ? ' is-muted' : ' is-none'; }

            var badge = null;
            if (props.pastVerdict && i === 3) badge = h('span', { className: 'bdg bdg-default primary font-label-sm cd-wf__pin' }, props.pastVerdict);
            else if (props.reviewRound >= 2 && i === 3 && !skip) badge = h('span', { className: 'bdg bdg-default primary font-label-sm cd-wf__pin' }, 'Re-review ' + props.reviewRound +  'round');

            var nodeInner = done ? h('svg', { 'aria-hidden': 'true' }, h('use', { href: '#i-check-mark' })) : null;
            // 노드(위) → 단계명 → 날짜(원 중심 정렬, D-day·편차는 날짜 오른쪽에 비대칭 배치)
            var inner = [
              h('span', { className: 'cd-wf__noderow', key: 'nd' }, h('span', { className: 'cd-wf__node' }, nodeInner)),
              h('span', { className: 'cd-wf__lb font-label-md', key: 'lb' }, st),
              h('span', { className: 'cd-wf__dateline', key: 'dl' }, h('span', { className: valCls }, valTxt))
            ];
            var nodeCol = readOnly
              ? h('span', { className: 'cd-wf__nodebtn' }, inner)
              : h('button', { type: 'button', 'data-wfidx': i, className: 'cd-wf__nodebtn', 'aria-expanded': openNode === i ? 'true' : 'false', 'aria-label': st + ' stage schedule', onClick: function (e) { e.stopPropagation(); props.onNode(openNode === i ? null : i); } }, inner);

            // 현재 단계 인라인 트리거(tonal) — 화면당 하나
            var ctaEl = (!readOnly && current && curCta) ? h('button', { className: 'btn btn-sm bs cd-wf__cta', type: 'button',
              onClick: function (e) { e.stopPropagation(); if (curCta.on === false) props.toast(curCta.gate || 'Cannot proceed yet'); else curCta.run(); } },
              curCta.icon ? h('svg', { 'aria-hidden': 'true' }, h('use', { href: '#' + curCta.icon })) : null, h('span', null, curCta.label)) : null;

            // 일정 팝오버 — 노드 클릭 시 그 단계 계획/실적 보기 + 인라인 계획일 수정(사이드시트 없음)
            var editing = props.editNode === i;
            var canEdit = !done && !skip && i >= 1;   // 현재·예정 단계의 계획일은 수정 가능
            var stateText = skip ? 'Skipped' : done ? 'Done' : current ? 'Current stage' : 'Planned';
            var pHead = h('div', { className: 'cd-wf__pop-hd', key: 'hd' }, h('b', { className: 'cd-wf__pop-title' }, st), h('span', { className: 'cd-wf__pop-st font-label-sm' }, stateText));
            var pInfo = h('div', { className: 'cd-wf__pop-info', key: 'info' },
              h('div', { className: 'cd-wf__pop-row' }, h('b', { className: plan ? '' : 'is-none' }, plan || 'Not set'), h('span', null, 'Planned date')),
              h('div', { className: 'cd-wf__pop-row' }, h('b', { className: act ? '' : 'is-none' }, act || (done ? (plan || '—') : 'Not recorded')), h('span', null, 'Actual date')));
            var pop = (!readOnly && openNode === i) ? h(WfPop, { idx: i, narrow: !canEdit },
              pHead, pInfo,
              canEdit
                ? h('div', { className: 'cd-wf__pop-edit', key: 'edit' },
                    h('div', { className: 'cd-wf__pop-editlb font-label-sm' }, 'Edit planned date'),
                    h('p', { className: 'cd-wf__pop-hint font-label-sm' },
                      props.setupSeq
                        ? (STAGES.slice(1).filter(function (_, k) { return !plans[k + 1]; }).length + ' stages left · pick a date to move to the next stage')
                        : 'Selecting a date changes the planned date right away'),
                    h('div', { className: 'cd-wf__pop-cal' },
                      h(Calendar, { value: plan || null, defaultMonth: plan || TODAY,
                        min: (i >= 1 && plans[i - 1]) ? new Date(parseD(plans[i - 1])) : undefined,
                        max: plans[i + 1] ? new Date(parseD(plans[i + 1])) : undefined,
                        onChange: function (d) { props.onSavePlan(i, fmtD(d)); } })))
                : null) : null;

            var item = h('span', { className: 'cd-wf__item' + (done ? ' is-done' : current ? ' is-current' : '') + (skip ? ' is-skip' : '') + (current && ctaEl ? ' is-cur-cta' : '') + (i < STAGES.length - 1 ? ' has-line' : '') + (props.reviewedSkip && (i === 2 || i === 3) ? ' has-skipline' : '') + (openNode === i ? ' is-open' : ''), key: i },
              (badge || chip), nodeCol, ctaEl, pop);
            return item;
          })
        )
      ),
      props.branch
    );
  }

  // ── 게이트 ──
  // ── 항목별 "이번 차수 변경분" 생성기 ── (프로토타입: 유형별로 대표 변경 내용을 안정적으로 생성)
  var CHG_AUTHORS = ['Kang Dohyun', 'Kim Doyoon', 'Park Minsu', 'Oh Jiho', 'Jang Haneul', 'Seo Juwon', 'Kwon Narae', 'Jo Minji'];
  var MOD_FIELDS = [
    { f: 'Inspection cycle', a: '6개월', b: '3개월' },
    { f: 'Maintenance standard', a: 'STD-2024', b: 'STD-2026' },
    { f: 'Max operating temp', a: '80℃', b: '95℃' },
    { f: 'Preventive maintenance items', a: '4종', b: '6종' },
    { f: 'Department', a: '설비1팀', b: 'Equipment Operations Team' },
    { f: 'Replacement parts', a: '2종', b: '5종' },
    { f: 'Safety inspection grade', a: 'B', b: 'A' }
  ];
  var NEW_SPECS = [
    { f: 'Equipment category', v: 'Automated equipment' },
    { f: 'Rated capacity', v: '120 kW' },
    { f: 'Install location', v: 'B동 2층' },
    { f: 'Commissioning', v: '2026.03' }
  ];
  var NEW_REASONS = ['노후 Equipment 대체 및 생산능력 증대', '신규 라인 증설에 따른 도입', '품질 편차 개선을 위한 Equipment 표준화'];
  var EXCL_REASONS = ['노후화로 가동 중단, 신규 설비로 대체', 'Process 통합으로 사용 종료', '안전 기준 미달로 폐기 예정'];
  function hstr(s) { var h = 0, i; for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function itemChange(procName, it) {
    var seed = hstr(procName + '·' + it.name);
    var mon = 1 + (seed % 3), day = 2 + (seed % 26);
    var out = {
      author: CHG_AUTHORS[seed % CHG_AUTHORS.length],
      date: '2026.' + (mon < 10 ? '0' + mon : mon) + '.' + (day < 10 ? '0' + day : day),
      kind: it.kind
    };
    if (it.kind === '수정') {
      var n = 2 + (seed % 2), diffs = [], k;
      for (k = 0; k < n; k++) diffs.push(MOD_FIELDS[(seed + k * 3) % MOD_FIELDS.length]);
      out.diffs = diffs;
      out.reason = '정기 점검 결과 반영 및 최신 정비 표준 적용';
    } else if (it.kind === '신규') {
      var specs = [], j; for (j = 0; j < 3; j++) specs.push(NEW_SPECS[(seed + j) % NEW_SPECS.length]);
      out.specs = specs;
      out.reason = NEW_REASONS[seed % NEW_REASONS.length];
    } else {
      out.reason = EXCL_REASONS[seed % EXCL_REASONS.length];
    }
    return out;
  }

  function Gate(props) {
    var t = props.t, p = pct(t), ready = p >= 100, donePct = t.total ? (t.done / t.total * 100) : 0;
    var wip = props.notStarted ? 0 : t.wip, done = props.notStarted ? 0 : t.done;
    if (props.notStarted) { p = 0; ready = false; donePct = 0; }
    return h('div', { className: 'cd-gate', id: 'cdGate' },
      h('div', { className: 'cd-gate__head' },
        h('div', { className: 'cd-gate__rate' }, h('span', { className: 'cd-gate__pct' + (ready ? ' is-full' : '') }, p + '%'), h('span', { className: 'cd-gate__ratelb' }, 'Completion')),
        h('div', { className: 'cd-gate__legend' },
          h(Badge, { variant: 'ghost', tone: 'primary' }, 'Drafting ', h('b', null, wip)),
          h(Badge, { variant: 'ghost', tone: 'success' }, 'Completed ', h('b', null, done)))),
      h('div', { className: 'cd-gate__sbar' + (ready ? ' is-full' : '') }, h('i', { className: 'done', style: { width: donePct + '%' } }), h('i', { className: 'wip', style: { width: (100 - donePct) + '%' } }))
    );
  }

  // ── Process 표 ──
  function statusCell(t, notStarted) {
    if (notStarted) {
      // 생성 단계 — 아직 작성 전이라 진첩률·수치 없음. 상태만 대기.
      return h('div', { className: 'cd-stat' },
        h(Badge, { variant: 'ghost', tone: 'neutral', className: 'is-emphasis' }, 'Waiting'));
    }
    var p = pct(t), full = p >= 100;
    return h('div', { className: 'cd-stat' },
      h(Badge, { variant: 'ghost', tone: full ? 'success' : 'primary', className: 'is-emphasis' }, full ? 'Closing' : 'In Progress'),
      h('span', { className: 'cd-stat__bar' + (full ? ' is-full' : '') }, h('i', { style: { width: p + '%' } })),
      h('span', { className: 'cd-stat__frac' + (full ? ' is-full' : '') }, h('b', null, t.done), '/' + t.total));
  }
  function kindCell(s) {
    if (!s || !s.total) return h('span', { className: 'cd-kn is-zero' }, '—');
    var full = s.done === s.total;
    return h('span', { className: 'cd-kn' + (full ? ' is-full' : '') }, h('b', null, s.done), '/' + s.total);
  }
  function itemRow(it, pi, si, ii, type, onDone, onOpen, notStarted) {
    var bdg = notStarted
      ? h(Badge, { variant: 'ghost', tone: 'neutral', className: 'is-emphasis' }, 'Waiting')
      : h(Badge, { variant: 'ghost', tone: it.done ? 'success' : 'warning', className: 'is-emphasis' }, it.done ? 'Completed' : 'Drafting');
    // 작성 시작 전(생성 단계)에는 작성완료 토글 불가 — 정적 배지
    var btn = (notStarted || it.done) ? h('span', { className: 'cd-item__statusbtn' }, bdg)
      : h('button', { className: 'cd-item__statusbtn', type: 'button', title: 'Mark as completed', onClick: function (e) { e.stopPropagation(); onDone(pi, si, ii); } }, bdg);
    // 유형(신규/수정/제외) 열에는 체크로 소속 표기, 작성 상태는 맨 끝 열에 일괄 정렬. 행 클릭 → 변경분 시트.
    var chk = h('svg', { className: 'cd-item__chk i16', 'aria-hidden': 'true' }, h('use', { href: '#i-check-mark' }));
    return h('div', { className: 'cd-item' + (it.done ? '' : ' is-wip'), key: si + '-' + ii, role: 'button', tabIndex: 0, title: 'View changes', onClick: function () { onOpen && onOpen(pi, si, ii); }, onKeyDown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen && onOpen(pi, si, ii); } } },
      h('div', { className: 'cd-item__name' },
        h('span', { className: 'cd-item__txt', title: it.name }, it.name),
        h('span', { className: 'cd-item__meta' }, type)),
      h('div', { className: 'cd-item__kc' }, it.kind === '신규' ? chk : null),
      h('div', { className: 'cd-item__kc' }, it.kind === '수정' ? chk : null),
      h('div', { className: 'cd-item__kc' }, it.kind === '제외' ? chk : null),
      h('div', { className: 'cd-item__st' }, btn));
  }
  function ProcTable(props) {
    var proc = props.proc, openSet = props.openSet;
    var match = props.match || function () { return true; };
    var procMatch = props.procMatch || function () { return true; };
    var typeActive = !!props.itemActive;
    var active = !!props.filterActive;
    var order = props.order || proc.map(function (_, i) { return i; });
    var sort = props.sort || { key: '', dir: 'asc' };
    function sortTh(key, label, extraCls) {
      var sorted = sort.key === key;
      return h('div', { className: 'cd-th' + (extraCls || '') },
        h('span', { className: 'dt-th-sortable' + (sorted ? ' is-sorted' : '') + (sorted && sort.dir === 'desc' ? ' is-desc' : ''), role: 'button', tabIndex: 0, onClick: function () { props.onSort && props.onSort(key); }, onKeyDown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); props.onSort && props.onSort(key); } } },
          label, h('svg', { className: 'dt-th-sort-icon i12', 'aria-hidden': 'true' }, h('use', { href: '#i-chevron-down' }))));
    }
    var body = order.map(function (pi) {
      var p = proc[pi];
      // Process 상태 필터(Process 단위) → 행 표시 여부. 구분 필터(아이템 단위) → 노출 항목·집계.
      if (!procMatch(p)) return null;
      var mItems = [];
      p.sets.forEach(function (s) { s.items.forEach(function (it) { if (match(it, s.type)) mItems.push(it); }); });
      if (typeActive && !mItems.length) return null;
      var pt = tally(typeActive ? mItems : procItems(p));
      var ks = { 신규: { done: 0, total: 0 }, 수정: { done: 0, total: 0 }, 제외: { done: 0, total: 0 } };
      p.sets.forEach(function (s) { s.items.forEach(function (it) { if (typeActive && !match(it, s.type)) return; ks[it.kind].done += it.done ? 1 : 0; ks[it.kind].total++; }); });
      var ns = props.notStarted;
      var open = ns ? false : (typeActive ? true : !!openSet[pi]);
      var row = h('div', { className: 'cd-row cd-prow' + (open ? ' is-open' : '') + ((typeActive || ns) ? ' is-locked' : ''), role: ns ? undefined : 'button', tabIndex: ns ? undefined : 0, 'aria-expanded': ns ? undefined : open, onClick: ns ? undefined : function () { if (!typeActive) props.onToggle(pi); }, onKeyDown: ns ? undefined : function (e) { if (!typeActive && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); props.onToggle(pi); } } },
        h('div', { className: 'cd-pname' }, ns ? null : h('svg', { className: 'cd-pname__chev' }, h('use', { href: '#i-chevron-right' })), h('span', { className: 'cd-pname__txt' }, p.name)),
        h('div', { className: 'cd-knc' }, kindCell(ns ? null : ks.신규)), h('div', { className: 'cd-knc' }, kindCell(ns ? null : ks.수정)), h('div', { className: 'cd-knc' }, kindCell(ns ? null : ks.제외)), h('div', null, statusCell(pt, ns)));
      // 생성 단계는 작성 전—항목이 없으므로 드릴다운 없음(Process 행만 대기로 표시).
      if (ns) return h('div', { className: 'cd-pgroup', key: pi }, row);
      // 드릴다운 = 평면 리스트. 부모 열이 이미 유형(신규/수정/제외)을 요약하므로 재그룹핑하지 않음.
      //  원본 순서 그대로 노출 — 상태 변화로 항목 배치가 흔들리지 않도록 재정렬하지 않음.
      var drows = [];
      p.sets.forEach(function (s, si) { s.items.forEach(function (it, ii) { if (!typeActive || match(it, s.type)) drows.push({ it: it, type: s.type, si: si, ii: ii }); }); });
      var detail = drows.map(function (r) { return itemRow(r.it, pi, r.si, r.ii, r.type, props.onDone, props.onOpenItem, props.notStarted); });
      return h('div', { className: 'cd-pgroup', key: pi }, row, h('div', { className: 'cd-items' }, detail));
    });
    var shown = body.filter(Boolean).length;
    var visiblePis = order.filter(function (pi) { return procMatch(proc[pi]); });
    var allOpen = !props.notStarted && visiblePis.length > 0 && visiblePis.every(function (pi) { return typeActive ? true : !!openSet[pi]; });
    return h('div', { className: 'cd-st' }, h('div', { className: 'cd-stscroll' }, h('div', { className: 'cd-grid', id: 'cdGrid' },
      h('div', { className: 'cd-row cd-st__head' }, h('div', { className: 'cd-th cd-th--name' }, props.onToggleAll ? h('button', { type: 'button', className: 'cd-th-collapseall', onClick: function () { props.onToggleAll(visiblePis, allOpen); }, 'aria-label': allOpen ? 'Collapse all' : 'Expand all', title: allOpen ? 'Collapse all' : 'Expand all' }, h('svg', { className: 'i16' + (allOpen ? '' : ' is-closed'), 'aria-hidden': 'true' }, h('use', { href: '#i-chevron-right' }))) : null, h('span', { className: 'dt-th-sortable' + (sort.key === 'name' ? ' is-sorted' : '') + (sort.key === 'name' && sort.dir === 'desc' ? ' is-desc' : ''), role: 'button', tabIndex: 0, onClick: function () { props.onSort && props.onSort('name'); }, onKeyDown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); props.onSort && props.onSort('name'); } } }, 'Process', h('svg', { className: 'dt-th-sort-icon i12', 'aria-hidden': 'true' }, h('use', { href: '#i-chevron-down' })))), h('div', { className: 'cd-th num' }, '신규'), h('div', { className: 'cd-th num' }, '수정'), h('div', { className: 'cd-th num' }, '제외'), sortTh('pct', '상태', ' num')),
      body,
      active && !shown ? h('div', { className: 'cd-empty' }, 'No processes match your filters. Try adjusting them.') : null
    )));
  }

  // ── 변경 이력 (공용 .hist 컴포넌트) ──
  function HistoryTL(props) {
    var H = props.history;
    if (!H.length) return h('div', { className: 'hist-empty font-body-sm' }, 'No history yet. Stage transitions and schedule changes are recorded here.');
    function arrow(k) { return h('svg', { className: 'hist-diff__arr i12', 'aria-hidden': 'true', key: k }, h('use', { href: '#i-arrow-right' })); }
    function relTime(d) { var p = parseD(d), t = parseD(TODAY); if (!p || !t) return ''; var days = Math.round((t - p) / 86400000); if (days <= 0) return 'Today'; if (days === 1) return 'Yesterday'; if (days < 7) return days + ' days ago'; if (days < 28) return Math.round(days / 7) + ' weeks ago'; if (days < 365) return Math.round(days / 30) + ' months ago'; return Math.max(1, Math.round(days / 365)) + ' years ago'; }
    function dDiff(a, b) { var pa = parseD(a), pb = parseD(b); if (!pa || !pb) return null; return Math.round((pb - pa) / 86400000); }
    function imp(cls, label) { return h('span', { className: 'hist-diff__badge ' + cls, key: 'b' }, label); }
    return h('div', { className: 'hist' }, H.map(function (hh, idx) {
      var dotcls, head, vals = null;
      if (hh.kind === 'plan') {
        dotcls = 'is-warning'; head = h('span', null, h('b', null, hh.label), ' planned date changed');
        var d = dDiff(hh.oldV, hh.newV); var badge = d > 0 ? imp('is-extend', '+' + d + ' days extended') : d < 0 ? imp('is-early', (-d) + ' days shortened') : null;
        vals = [h('span', { className: 'hist-diff__from', key: 1 }, hh.oldV), arrow(1.5), h('span', { className: 'hist-diff__to', key: 2 }, hh.newV), badge];
      } else if (hh.kind === 'revert') {
        dotcls = 'is-danger'; head = h('span', null, h('b', null, hh.to), ' stage reverted');
        vals = [h('span', { className: 'hist-diff__prev', key: 1 }, hh.from), arrow(1.5), h('span', { className: 'hist-diff__to', key: 2 }, hh.to)];
      } else if (hh.kind === 'rework') {
        dotcls = 'is-warning'; head = h('span', null, h('b', null, hh.to), ' stage reverted for rework');
        vals = [h('span', { className: 'hist-diff__prev', key: 1 }, hh.from), arrow(1.5), h('span', { className: 'hist-diff__to', key: 2 }, hh.to)];
      } else if (hh.kind === 'skip') {
        dotcls = 'is-success'; head = h('span', null, h('b', null, 'Review'), ' skipped');
        vals = [h('span', { className: 'hist-diff__prev', key: 1 }, hh.from), arrow(1.5), h('span', { className: 'hist-diff__to', key: 2 }, hh.to), imp('is-early', 'Skip re-review')];
      } else if (hh.kind === 'notice') { dotcls = 'is-success'; head = h('span', null, 'Authoring schedule announced'); }
      else if (hh.kind === 'renotice') { dotcls = 'is-warning'; head = h('span', null, 'Authoring schedule re-announced'); }
      else if (hh.kind === 'review-call') { dotcls = 'is-success'; head = h('span', null, 'Review notice sent'); }
      else if (hh.kind === 'review-recall') { dotcls = 'is-warning'; head = h('span', null, 'Review schedule re-announced'); }
      else if (hh.kind === 'close-notice') { dotcls = 'is-success'; head = h('span', null, 'Authoring deadline notice sent'); }
      else if (hh.kind === 'minute') { dotcls = 'is-success'; head = h('span', null, 'Meeting notes registered', hh.label ? ' · ' + hh.label : ''); }
      else if (hh.kind === 'nudge') { dotcls = 'is-success'; head = h('span', null, 'Reminder email sent to ', h('b', null, (hh.count || 0) + ' people'), ''); }
      else if (hh.kind === 'approve-req') { dotcls = 'is-success'; head = h('span', null, 'Approval requested'); }
      else if (hh.kind === 'deploy') { dotcls = 'is-success'; head = h('span', null, 'Deployment completed'); }
      else { dotcls = 'is-success'; head = h('span', null, h('b', null, hh.to), ' stage transitioned');
        var v = hh.v || 0; var badge2 = v > 0 ? imp('is-late', v + ' days late') : v < 0 ? imp('is-early', (-v) + ' days shortened') : null;
        vals = [h('span', { className: 'hist-diff__prev', key: 1 }, hh.from), arrow(1.5), h('span', { className: 'hist-diff__to', key: 2 }, hh.to), badge2];
      }
      var sys = hh.sys || hh.who === '시스템';
      var subj = sys ? h('b', { key: 's' }, '시스템') : h('b', { key: 's' }, hh.who);
      var conn = sys ? '' : '';
      var exact = hh.at + ' ' + (hh.t || '00:00');
      var detail = (vals || hh.reason) ? h('div', { className: 'hist-detail' },
        vals ? h('div', { className: 'hist-diff font-body-sm' }, vals) : null,
        hh.reason ? h('p', { className: 'hist-note font-body-sm' }, h('span', { className: 'hist-note__k' }, 'Reason'), hh.reason) : null) : null;
      return h('div', { className: 'hist-row', key: idx },
        h('span', { className: 'hist-dot ' + dotcls }),
        h('div', { className: 'hist-body' },
          h('p', { className: 'hist-when font-label-sm', title: exact }, relTime(hh.at)),
          h('p', { className: 'hist-head font-body-md' }, subj, conn, head),
          detail));
    }));
  }

  // ── 인물 피커 (Tag + Select 로 추가/제거) ──
  // 인물 검색 피커 — 새 차수(조직도)와 동일: [추가] → 검색 드롭다운 → 제거 가능한 태그.
  function PeoplePicker(props) {
    var names = props.names, setNames = props.setNames;
    var s_open = useState(false), open = s_open[0], setOpen = s_open[1];
    var s_q = useState(''), q = s_q[0], setQ = s_q[1];
    var wrapRef = useRef(null);
    var trigRef = useRef(null);
    var popRef = useRef(null);
    useEffect(function () {
      if (!open) return;
      function onDoc(e) { if (wrapRef.current && !wrapRef.current.contains(e.target)) { setOpen(false); setQ(''); } }
      document.addEventListener('mousedown', onDoc);
      return function () { document.removeEventListener('mousedown', onDoc); };
    }, [open]);
    // 팝오버는 "추가" 트리거 버튼에 앵커(고정 위치가 아님) — 태그가 늘어나 버튼이 줄바꿈되어도 항상 버튼 바로 아래에 붙는다.
    // 기본: 트리거 좌측 하단 4px. 우측이 뷰포트를 벗어나면 우측 정렬로, 하단 공간이 부족하면 위로 뒤집는다.
    // (일정 팝오버 WfPop과 동일한 position:fixed + getBoundingClientRect 계산 방식.)
    React.useLayoutEffect(function () {
      if (!open) return;
      var pop = popRef.current, trig = trigRef.current;
      if (!pop || !trig) return;
      var m = 4;
      function place() {
        var t = trig.getBoundingClientRect();
        var w = pop.offsetWidth || 300, hgt = pop.offsetHeight || 300;
        var left = t.left;
        if (left + w + m > window.innerWidth) left = Math.max(m, t.right - w);
        left = Math.min(left, window.innerWidth - w - m);
        var top = t.bottom + m;
        if (top + hgt + m > window.innerHeight) {
          var up = t.top - hgt - m;
          top = (up >= m) ? up : Math.max(m, window.innerHeight - hgt - m);
        }
        pop.style.left = Math.round(left) + 'px';
        pop.style.top = Math.round(top) + 'px';
      }
      place();
      var scroller = trig.closest('.modal-body') || trig.closest('.scroll');
      window.addEventListener('resize', place);
      window.addEventListener('scroll', place, true);
      if (scroller) scroller.addEventListener('scroll', place, { passive: true });
      return function () {
        window.removeEventListener('resize', place);
        window.removeEventListener('scroll', place, true);
        if (scroller) scroller.removeEventListener('scroll', place);
      };
    }, [open, names.length]);
    var ql = q.trim().toLowerCase();
    var results = !ql ? [] : PEOPLE.filter(function (p) { return (p.n + ' ' + p.t + ' ' + p.o).toLowerCase().indexOf(ql) >= 0; });
    function add(n) { if (names.indexOf(n) < 0) setNames(names.concat([n])); }
    return h('div', { className: 'pfield' + (open ? ' is-open' : ''), ref: wrapRef, 'data-field': props.field },
      names.map(function (n) { var p = personByName(n); if (!p) return null;
        return h(Tag, { key: n, className: 'tag-md tag-dismissible no-hash', onRemove: function () { setNames(names.filter(function (x) { return x !== n; })); } },
          h('span', { className: 'tag-text' }, h('span', { className: 'tag-name' }, p.n), h('span', { className: 'tag-meta' }, metaOf(p)))); }),
      h('button', { className: 'pf-trig btn bg btn-sm', type: 'button', ref: trigRef, onClick: function () { setQ(''); setOpen(!open); } },
        h('svg', { className: 'pf-plus i12', 'aria-hidden': 'true' }, h('use', { href: '#i-add' })), 'Add'),
      open ? h('div', { className: 'cd-pf-pop', ref: popRef },
        h('div', { className: 'cd-pf-search' },
          h('svg', { className: 'i16', 'aria-hidden': 'true' }, h('use', { href: '#i-search' })),
          h('input', { type: 'text', placeholder: 'Search name · title · dept', 'aria-label': 'Search people', value: q, autoFocus: true, onChange: function (e) { setQ(e.target.value); } })),
        h('div', { className: 'cd-pf-results' },
          !ql ? h('div', { className: 'cd-pf-empty' }, 'Search by name · title · department')
          : !results.length ? h('div', { className: 'cd-pf-empty' }, 'No results')
          : results.map(function (p) { var on = names.indexOf(p.n) >= 0;
              return h('button', { key: p.n, className: 'cd-pi' + (on ? ' on' : ''), type: 'button', disabled: on, onClick: function () { add(p.n); } },
                h('span', { className: 'cd-pi__main' }, h('span', { className: 'cd-pi__name' }, p.n), h('span', { className: 'cd-pi__meta' }, metaOf(p))),
                on ? h('span', { className: 'cd-pi__ck' }, h('svg', { className: 'i16', 'aria-hidden': 'true' }, h('use', { href: '#i-check-mark' }))) : null); }))) : null
    );
  }

  function recipients(to, setTo, cc, setCc) {
    return h('div', { className: 'cd-rcpt' },
      h('div', { className: 'cd-rcpt__line' }, h('span', { className: 'cd-rcpt__lb font-label-sm' }, 'To'), h(PeoplePicker, { field: 'to', names: to, setNames: setTo })),
      h('div', { className: 'cd-rcpt__line' }, h('span', { className: 'cd-rcpt__lb font-label-sm' }, 'Cc'), h(PeoplePicker, { field: 'cc', names: cc, setNames: setCc })));
  }
  function fld(label, req, control, hint) {
    return h('div', { className: 'fld' }, h('label', { className: 'fl font-label-sm' }, label, req ? h('span', { className: 'req' }, '*') : null), control, hint ? h('span', { className: 'fh font-label-sm' }, hint) : null);
  }

  // ════════════════════════════════════════════════════════════
  function App() {
    var s_collapsed = useState(false), collapsed = s_collapsed[0], setCollapsed = s_collapsed[1];
    var s_nav = useState(null), navKey = s_nav[0], setNavKey = s_nav[1];
    var s_tab = useState('status'), tab = s_tab[0], setTab = s_tab[1];
    var s_idx = useState(INIT_IDX), idx = s_idx[0], setIdx = s_idx[1];
    var s_deployed = useState(false), deployed = s_deployed[0], setDeployed = s_deployed[1];
    var s_skip = useState(false), skipNext = s_skip[0], setSkipNext = s_skip[1];               // 조건부 승인 → 다음 마감이 리뷰를 건너뛴다
    var s_rvskip = useState(false), reviewedSkip = s_rvskip[0], setReviewedSkip = s_rvskip[1]; // 리뷰 노드를 'Skipped'으로 렌더
    var s_round = useState(INIT_IDX >= 3 ? 1 : 0), reviewRound = s_round[0], setReviewRound = s_round[1];
    var s_verdict = useState(INIT_IDX >= 4 ? 'Recommend approval' : null), reviewVerdict = s_verdict[0], setReviewVerdict = s_verdict[1];  // 이번 리뷰 회차의 회의록 결과(분기 트리거) — 등록 전엔 null. 승인 단계로 바로 진입한 경우(URL stage) 리뷰 통과로 간주.
    var s_rerev = useState(false), reReviewPending = s_rerev[0], setReReviewPending = s_rerev[1];  // 보완 후 재리뷰로 되돌아온 상태(카드 하단 근거 유지용)
    var s_planpend = useState(!REC.canon && INIT_IDX === 0), planPending = s_planpend[0], setPlanPending = s_planpend[1];  // 작성 복귀/최초 생성 — 계획일 재수립 필요(하류 단계 계획일 미정)
    var s_past = useState([]), pastRounds = s_past[0], setPastRounds = s_past[1];   // 지난 리뷰 회차 스냅샷(되돌아보기용)
    var s_view = useState(null), viewRound = s_view[0], setViewRound = s_view[1];   // null=현재, 숫자=pastRounds 인덱스 보기
    var s_proc = useState(function () { var p = buildProc(); deriveProc(p, REC.canon ? 0 : REC.rate); return p; }), proc = s_proc[0], setProc = s_proc[1];
    var s_open = useState({}), openSet = s_open[0], setOpenSet = s_open[1];
    var s_hist = useState(seedHistory), history = s_hist[0], setHistory = s_hist[1];
    var s_min = useState([
      { date: '2026.06.16', time: '14:00', place: '본관 3층 회의실 A · 온라인(Teams) 병행', title: '마감 전 Process 리뷰 회의', stage: 'Review', result: '보완 후 재리뷰', author: 'Lee Ganza', attendees: ['이간사 프로', '정우성 프로', '신우진 프로', '최선호 프로', '박성호 프로', '정민아 프로'], note: 'Process A-4·Process A-7 항목 보완 요청, 재리뷰 일정 합의.' },
      { date: '2026.06.11', time: '10:00', place: '본관 3층 회의실 A · 온라인(Teams) 병행', title: '작성 착수 킥오프', stage: 'Authoring', author: 'Lee Ganza', attendees: ['이간사 프로', '정우성 프로', '신우진 프로', '최선호 프로'], note: '15개 Process 담당자 배정 및 작성 기준 공유.' }
    ]), minutes = s_min[0], setMinutes = s_min[1];
    var s_actual = useState(seedActual), actual = s_actual[0], setActual = s_actual[1];
    var s_start = useState((!REC.canon && INIT_IDX === 0) ? null : REC.start), curStart = s_start[0], setCurStart = s_start[1];
    var s_end = useState((!REC.canon && INIT_IDX === 0) ? null : REC.end), curEnd = s_end[0], setCurEnd = s_end[1];
    var s_sheet = useState(null), sheet = s_sheet[0], setSheet = s_sheet[1];   // {type}
    var s_modal = useState(null), modal = s_modal[0], setModal = s_modal[1];   // 'revert'|'approve'
    var s_filter = useState({ status: [], kind: [], type: [], pstatus: [] }), filters = s_filter[0], setFilters = s_filter[1];   // 공정별 현황 필터 (작성 상태·유형·구분 = 아이템 / Process 상태 = Process 단위)
    var s_fopen = useState(false), fopen = s_fopen[0], setFopen = s_fopen[1];   // 필터 패널 열림
    var s_nudge = useState(null), nudge = s_nudge[0], setNudge = s_nudge[1];   // 독려 메일 모달 상태 {sel, body}
    var s_sort = useState({ key: '', dir: 'asc' }), sort = s_sort[0], setSort = s_sort[1];   // Process 표 정렬 (기본 = Process 순서)
    var s_toast = useState(''), toastMsg = s_toast[0], setToastMsg = s_toast[1];
    var toastRef = useRef();
    var s_opennode = useState(null), openNode = s_opennode[0], setOpenNode = s_opennode[1];   // 일정 팝오버가 열린 스텝퍼 노드 인덱스
    var s_editnode = useState(null), editNode = s_editnode[0], setEditNode = s_editnode[1];     // 팝오버 안에서 계획일 인라인 편집 중인 노드
    var s_editval = useState(''), editVal = s_editval[0], setEditVal = s_editval[1];
    var s_confirmPlan = useState(null), confirmPlan = s_confirmPlan[0], setConfirmPlan = s_confirmPlan[1];   // 이미 수립된 계획일을 바꿀 때 확인 + 사유 입력
    var s_confirmReason = useState(''), confirmReason = s_confirmReason[0], setConfirmReason = s_confirmReason[1];
    var s_reann = useState(false), reannPending = s_reann[0], setReannPending = s_reann[1];   // 계획일 변경 후 재공지 대기(공지된 일정이 바뀜 → 담당자 재안내 필요)
    useEffect(function () { setOpenNode(null); setEditNode(null); setReannPending(false); }, [idx]);
    // 데모 가이드 동기화 — 현재 단계(idx)·계획일 상태를 방송해, 사용자가 실제 버튼으로 단계를 전진시키면 가이드 포인터가 따라오게 한다.
    useEffect(function () { try { window.dispatchEvent(new CustomEvent('elmstagechange', { detail: { idx: idx, planPending: planPending } })); } catch (e) {} }, [idx, planPending]);
    useEffect(function () {
      if (openNode == null) return;
      function onDoc(e) { if (!(e.target.closest && e.target.closest('.cd-wf__item'))) { setOpenNode(null); setEditNode(null); } }
      function onKey(e) { if (e.key === 'Escape') { setOpenNode(null); setEditNode(null); } }
      var id = setTimeout(function () { document.addEventListener('click', onDoc); document.addEventListener('keydown', onKey); }, 0);   // 다음 틱에 부착 — 여는 클릭이 즉시 닫히는 레이스 방지
      return function () { clearTimeout(id); document.removeEventListener('click', onDoc); document.removeEventListener('keydown', onKey); };
    }, [openNode]);

    // 계획일은 단계별로 명시 입력(파생 아님). 최초 생성 차수는 전액 미정으로 시작해 간사가 직접 수립한다.
    var s_plans = useState(function () { return (!REC.canon && INIT_IDX === 0) ? ['', '', '', '', '', ''] : planDates(REC.start, REC.end, REC.deploy); }), plans = s_plans[0], setPlans = s_plans[1];
    var t = overall(proc);
    var hundred = pct(t) >= 100;

    // ── 공정별 현황 필터 ── 작성 상태·유형·구분 = 아이템 단위, Process 상태(진행/완료) = Process 단위
    var itemActive = (filters.status.length + filters.kind.length + filters.type.length) > 0;
    var pstatusActive = filters.pstatus.length > 0;
    var filterActive = itemActive || pstatusActive;
    var filterCount = filters.status.length + filters.kind.length + filters.type.length + filters.pstatus.length;
    function itemMatch(it, setType) {
      if (filters.status.length && filters.status.indexOf(it.done ? 'Completed' : 'Drafting') < 0) return false;
      if (filters.kind.length && filters.kind.indexOf(it.kind) < 0) return false;
      if (filters.type.length && filters.type.indexOf(setType) < 0) return false;
      return true;
    }
    function procMatch(p) { if (!pstatusActive) return true; var full = pct(procTally(p)) >= 100; return filters.pstatus.indexOf(full ? 'Closing' : 'In Progress') >= 0; }
    function shownItemCount() {
      var n = 0;
      proc.forEach(function (p) {
        if (!procMatch(p)) return;
        p.sets.forEach(function (s) { s.items.forEach(function (it) { if (itemMatch(it, s.type)) n++; }); });
      });
      return n;
    }
    function toggleFilter(dim, val) {
      setFilters(function (F) {
        var arr = F[dim].slice(), i = arr.indexOf(val);
        if (i < 0) arr.push(val); else arr.splice(i, 1);
        var N = Object.assign({}, F); N[dim] = arr; return N;
      });
    }
    function clearFilters() { setFilters({ status: [], kind: [], type: [], pstatus: [] }); }

    // ── Process 정렬 (진행률 점검 가속: 진척률↑ 정렬 시 뒤처진 공정이 위로) ──
    function procSortVal(p, key) {
      var tl = procTally(p);
      if (key === 'pct') return pct(tl);
      if (key === 'wip') return tl.wip;
      if (key === 'name') return p.name;
      return 0;
    }
    var procOrder = proc.map(function (_, i) { return i; });
    if (sort.key) {
      procOrder.sort(function (a, b) {
        var va = procSortVal(proc[a], sort.key), vb = procSortVal(proc[b], sort.key), c;
        if (typeof va === 'string') c = va.localeCompare(vb, 'ko'); else c = va < vb ? -1 : va > vb ? 1 : 0;
        return sort.dir === 'desc' ? -c : c;
      });
    }
    function onSort(key) { setSort(function (s) { return s.key === key ? { key: key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key: key, dir: 'asc' }; }); }

    // ── 독려 대상: 작성중 항목이 남은 공정(현재 필터 반영) → 담당자별 집계 ──
    function pendingProcs() {
      return proc.map(function (p) {
        if (!procMatch(p)) return null;
        var wip = 0;
        p.sets.forEach(function (s) { s.items.forEach(function (it) { if (!it.done && (!itemActive || itemMatch(it, s.type))) wip++; }); });
        return { name: p.name, lead: p.lead, wip: wip };
      }).filter(function (x) { return x && x.wip > 0; });
    }
    var pending = pendingProcs();
    var pendingLeads = pending.reduce(function (acc, p) { if (acc.indexOf(p.lead) < 0) acc.push(p.lead); return acc; }, []);
    function nudgeRecipients() {
      return pendingLeads.map(function (lead) {
        var ps = pending.filter(function (x) { return x.lead === lead; });
        var pr = personByName(lead) || {};
        return { lead: lead, org: pr.o || '', title: pr.t || '', procs: ps.map(function (x) { return x.name; }), wip: ps.reduce(function (a, b) { return a + b.wip; }, 0) };
      });
    }
    function openNudge() {
      if (!pendingLeads.length) { toast(filterActive ? 'No drafting owners match the current filter' : 'No items in progress'); return; }
      var rc = nudgeRecipients();
      var body = '[' + REC.product + ' · ' + REC.no + ' Cycle Equipment Roadmap] Authoring reminder\n\nHello. The roadmap authoring for your assigned processes is not yet complete.\nPlease complete the remaining items by the deadline.\n\n· Deadline: ' + (curEnd || 'Not set') + '\n· Check: Equipment Roadmap > ' + REC.product + ' ' + REC.no + ' > Status';
      setNudge({ sel: rc.map(function (r) { return r.lead; }), body: body });
    }
    function toggleNudge(lead) {
      setNudge(function (N) { if (!N) return N; var arr = N.sel.slice(), i = arr.indexOf(lead); if (i < 0) arr.push(lead); else arr.splice(i, 1); return Object.assign({}, N, { sel: arr }); });
    }
    function sendNudge() {
      if (!nudge) return;
      if (!nudge.sel.length) { toast('Select at least one'); return; }
      var n = nudge.sel.length;
      setNudge(null);
      logHistory({ kind: 'nudge', count: n });
      toast('Reminder email sent to ' + n + ' recipients notified');
    }

    function toast(msg) { setToastMsg(msg); clearTimeout(toastRef.current); toastRef.current = setTimeout(function () { setToastMsg(''); }, 2800); }
    function logHistory(rec) { rec.at = rec.at || TODAY; rec.t = rec.t || nowTime(); rec.who = rec.who || 'Lee Ganza'; if (!rec.role && !rec.sys) rec.role = 'Coordinator'; setHistory(function (H) { return [rec].concat(H); }); }

    function logStage(from, to, plan) { var p = parseD(plan), a = parseD(TODAY); var v = (p && a) ? Math.round((a - p) / 86400000) : null; logHistory({ kind: 'stage', from: from, to: to, actual: TODAY, plan: plan, v: v }); }
    function advance() {
      if (idx >= 5) return;
      var na = actual.slice(); na[idx] = TODAY; setActual(na);
      logStage(STAGES[idx], STAGES[idx + 1], plans[idx]);
      if (idx + 1 === 3) { setReviewRound(function (r) { return r + 1; }); setReviewVerdict(null); setReReviewPending(false); }   // 리뷰 진입 = 회차 +1, 판정 초기화(회의록 등록 전)
      setIdx(idx + 1);
    }
    // 작성 마감(작성→마감). 조건부 승인 대기(skipNext)면 마감으로 가되 리뷰를 생략 표시하고,
    //  마감 단계의 연결 버튼이 'Request approval'으로 바뀌어 리뷰를 건너뛰고 승인으로 넘어간다.
    function doDeploy() { setDeployed(true); var na = actual.slice(); na[5] = TODAY; setActual(na); logHistory({ kind: 'deploy' }); toast('Deployment completed · visible to general users'); }
    function closeAdvance() {
      if (idx !== 1) { advance(); return; }
      var na = actual.slice(); na[1] = na[1] || TODAY; na[2] = TODAY; setActual(na);
      logStage('Authoring', 'Closing', plans[1]);
      if (skipNext) { logHistory({ kind: 'skip', from: 'Review', to: 'Approval', reason: 'Conditional approval — skip re-review' }); setReviewedSkip(true); setSkipNext(false); }
      setIdx(2);
    }
    // 마감(재리뷰 생략)에서 리뷰를 건너뛰어 승인 단계로 진입. 승인 요청은 승인 단계에서 별도로 상신한다.
    function enterApprovalSkip() { var na = actual.slice(); na[3] = na[3] || TODAY; na[2] = na[2] || TODAY; setActual(na); setReviewVerdict('Recommend approval'); logStage('Closing', 'Approval', plans[2]); setIdx(4); }
    // 리뷰 결과에 따라 작성으로 복귀(보완). skip=true면 재리뷰 생략(조건부 승인) 대기.
    //  · 복귀 전 현 회차를 pastRounds에 스냅샷해 된다(이전 회차 되돌아보기).
    //  · 작성 단계는 일정을 다시 잡는 것부터 — 하류 단계 계획일을 리셋하고(planPending) 재수립을 유도한다.
    function returnToWriting(skip, reason, verdict) {
      setPastRounds(function (R) { return R.concat([{ round: reviewRound, plans: plans.slice(), actual: actual.slice(), verdict: verdict || reviewVerdict, skipped: !!skip }]); });
      var na = actual.slice(); na[2] = null; na[3] = null; setActual(na);
      logHistory({ kind: 'rework', from: 'Review', to: 'Authoring', reason: reason });
      setCurStart(null); setCurEnd(null); setPlanPending(true);
      setPlans(function (P) { return [P[0], '', '', '', '', '']; });   // 작성 이후 계획일 리셋 — 전 단계 재수립 유도
      setSkipNext(!!skip); setReviewedSkip(false); setReviewVerdict(null); setReReviewPending(!skip); setViewRound(null); setIdx(1);
    }
    // 리뷰 회의록 결과 기록이 분기 트리거 — 조건부 승인·보완 후 재리뷰는 등록 즉시 작성으로 복귀, 승인 권고는 리뷰 유지.
    function onReviewResult(result) {
      if (result === 'Conditional approval') { returnToWriting(true, 'Review outcome: conditional approval — approve after rework', result); toast('Conditional approval · return to authoring and re-plan dates'); }
      else if (result === '보완 후 재리뷰') { returnToWriting(false, 'Review outcome: rework then re-review — redo then re-review', result); toast('Rework then re-review · return to authoring and re-plan dates'); }
      else { setReviewVerdict(result); if (idx === 3) advance(); toast('Recommend approval · moved to approval stage'); }
    }
    function revert() { if (idx <= 0) return; var na = actual.slice(); na[idx - 1] = null; setActual(na); logHistory({ kind: 'revert', from: STAGES[idx], to: STAGES[idx - 1] }); setReviewedSkip(false); setIdx(idx - 1); }
    function markDone(pi, si, ii) { setProc(function (P) { var N = P.slice(); N[pi].sets[si].items[ii].done = true; return N; }); }
    function toggleProc(pi) { setOpenSet(function (o) { var n = Object.assign({}, o); n[pi] = !n[pi]; return n; }); }
    function toggleAllProc(visiblePis, allOpen) { setOpenSet(function (o) { var n = Object.assign({}, o); (visiblePis || []).forEach(function (pi) { n[pi] = !allOpen; }); return n; }); }

    function latestReviewMinute() { for (var i = 0; i < minutes.length; i++) if (minutes[i].stage === 'Review') return minutes[i]; return null; }
    // 분기 트리거 = 이번 리뷰 회차에 등록한 회의록의 결과(reviewVerdict). 과거 회의록은 분기를 건드리지 않는다.
    function reviewOutcome() { return reviewVerdict; }

    // 인라인 계획일 입력 — 각 단계 계획일을 스텝퍼에서 바로 설정. 작성~배포 5개가 모두 채워지면 계획 수립 완료(planPending 해제).
    function setPlanAt(i, v) {
      var N = plans.slice(); N[i] = v;
      if (i === 1 && v) { N[0] = fmtD(new Date(parseD(v) - 7 * 86400000)); setCurEnd(v); }
      setPlans(N);
      var allSet = [1, 2, 3, 4, 5].every(function (k) { return N[k]; });
      setPlanPending(!allSet);
    }
    // 공지/재공지 — 작성 시작·마감일만 갱신(리뷰·승인·배포 계획일은 유지). 계획 수립은 applyPlan이 담당.
    function applySchedule(start, end, logChange) {
      var prevPlan = plans[1];
      setCurStart(start); setCurEnd(end);
      setPlans(function (P) { var N = P.slice(); N[1] = end; if (start) N[0] = fmtD(new Date(parseD(start) - 7 * 86400000)); return N; });
      if (logChange && end && prevPlan && end !== prevPlan) logHistory({ kind: 'plan', label: '작성 마감일', oldV: prevPlan, newV: end });
      if (logChange) setReannPending(false);   // 재공지 발송 후 대기 해제
    }
    // 계획일 수립 — 전 단계 계획일을 명시적으로 한 번에 확정한다(작성 시작 + 작성마감·마감·리뷰·승인·배포).
    function applyPlan(start, end, later) {
      setCurStart(start); setCurEnd(end);
      setPlans([start ? fmtD(new Date(parseD(start) - 7 * 86400000)) : '', end, later[0], later[1], later[2], later[3]]);
      setPlanPending(false);
    }

    // ── 데모 액션 등록 (핸들러만; 노출은 spa.js 카탈로그가 소유) ──
    useEffect(function () {
      if (!window.ELMSPA || !window.ELMSPA.demo) return;
      var inWrite = function () { return idx === 1; };   // 작성 단계에서만 활성
      // 계획일 미수립(전체 미정) 상태에서만 활성 — 오늘 기준으로 작성~배포 계획일을 한 번에 채운다.
      window.ELMSPA.demo.provide('cdFillDates', { enabled: function () { return planPending; }, run: function () {
        var t = parseD(TODAY), D = 86400000;
        applyPlan(
          fmtD(new Date(+t + 3 * D)),                                                        // 작성 시작
          fmtD(new Date(+t + 17 * D)),                                                       // 작성 마감
          [fmtD(new Date(+t + 20 * D)), fmtD(new Date(+t + 25 * D)), fmtD(new Date(+t + 30 * D)), fmtD(new Date(+t + 35 * D))]  // 마감·리뷰·승인·배포
        );
        setOpenNode(null); setEditNode(null);
        toast('Planned dates filled based on today');
      } });
      window.ELMSPA.demo.provide('cdWriteStart', { run: function () { setPlanPending(false); setIdx(1); setProc(function () { var p = buildProc(); deriveProc(p, 0); return p; }); } });
      window.ELMSPA.demo.provide('cdWriting', { enabled: inWrite, run: function () { setProc(function () { var p = buildProc(); deriveProc(p, 65, true); return p; }); } });
      window.ELMSPA.demo.provide('cdDone', { enabled: inWrite, run: function () { setProc(function (P) { var N = P.slice(); N.forEach(function (p) { p.sets.forEach(function (s) { s.items.forEach(function (it) { it.done = true; }); }); }); return N; }); } });
      window.ELMSPA.demo.provide('cdReset', { run: function () { location.reload(); } });
      // 단계 전환 트리거 시트/창 열기 — 가이드 스텝이 실제 UI(사이드 시트·모달)를 띄우도록. 단계(idx)로만 활성.
      window.ELMSPA.demo.provide('cdNotice', { enabled: function () { return idx === 0; }, run: function () { setSheet({ type: 'schedule', mode: 'notice' }); } });
      window.ELMSPA.demo.provide('cdClose', { enabled: function () { return idx === 1; }, run: function () { setSheet({ type: 'close' }); } });
      window.ELMSPA.demo.provide('cdReview', { enabled: function () { return idx === 2; }, run: function () { setSheet({ type: 'review', mode: 'notice' }); } });
      window.ELMSPA.demo.provide('cdMinute', { enabled: function () { return idx === 3; }, run: function () { setTab('review'); setSheet({ type: 'minute-add' }); } });
      window.ELMSPA.demo.provide('cdApprove', { enabled: function () { return idx === 4; }, run: function () { setModal('approve'); } });
    }, [idx, planPending]);

    // ── 현재 단계 액션 메시지 ──
    function actionMsg() {
      if (viewingPast) return null;
      var nxt = idx < 5 ? STAGES[idx + 1] : null, variant, title, desc;
      if (!planPending && reannPending) { variant = 'warning'; title = 'Planned date changed'; desc = h('span', null, 'Notify owners of the changed schedule via ', h('b', null, 'Re-notify schedule'), ' then proceed to the next stage.'); }
      else if (idx === 0) {
        if (planPending) { variant = 'warning'; title = 'Start by setting the planned dates'; desc = h('span', null, 'Cycle created. For the current stage, ', h('b', null, 'Set schedule'), ' to set planned dates for authoring, closing, review, approval, and deployment, then ', h('b', null, 'Announce schedule'), ' to begin.'); }
        else { variant = 'info'; title = 'Current stage · Created'; desc = h('span', null, 'Authoring schedule confirmed. ', h('b', null, 'Announce schedule'), ' to notify owners and move to the authoring stage.'); }
      }
      else if (idx === 1) {
        if (planPending) { variant = 'warning'; title = 'Re-plan the dates'; desc = h('span', null, 'Returned to the authoring stage. For the current stage, ', h('b', null, 'Set schedule'), ' to re-plan each date, then proceed with rework.'); }
        else if (hundred) { variant = 'success'; title = 'All items completed'; desc = h('span', null, '100% completion — now ', h('b', null, 'Close authoring'), ' to move to the closing stage.'); }
        else { variant = 'info'; title = 'Authoring in progress — drafting ' + t.wip + ' items'; desc = h('span', null, 'Once all process items are ', h('b', null, 'Completed'), ', completion reaches 100% and ', h('b', null, 'Closing'), ' can be moved to.'); }
      }
      else if (idx === 2) {
        if (reviewedSkip) { variant = 'success'; title = 'Current stage · Closing (re-review skipped)'; desc = h('span', null, 'Re-review is skipped due to conditional approval. ', h('b', null, 'Request approval'), ' to move to the approval stage.'); }
        else { variant = 'info'; title = 'Current stage · Closing'; desc = h('span', null, 'Once the closing review is done, ', h('b', null, 'Convene review'), ' to schedule the review and notify attendees.'); }
      }
      else if (idx === 3) {
        var rv = reviewOutcome();
        // 리뷰 단계에서 남는 결과는 'Recommend approval'뿐 — 조건부 승인·보완 후 재리뷰는 회의록 등록 즉시 작성으로 복귀한다.
        if (rv === 'Recommend approval') { variant = 'success'; title = 'Review passed · Recommend approval'; desc = h('span', null, 'The review meeting concluded with ', h('b', null, 'Recommend approval'), '. ', h('b', null, 'Request approval'), ' to move to the approval stage.'); }
        else { variant = 'info'; title = 'Current stage · Review'; desc = h('span', null, 'Record the review meeting outcome with ', h('b', null, 'Meeting notes'), ' and selecting an outcome determines the next path.'); }
      }
      else if (nxt) { variant = 'info'; title = 'Current stage · ' + STAGES[idx]; desc = h('span', null, 'Once this stage’s work is done, ', h('b', null, nxt), ' to move to the next stage.'); }
      else if (!deployed) { variant = 'info'; title = 'Current stage · Deployment'; desc = h('span', null, h('b', null, 'Deploy'), ' — clicking it lets general users view this.'); }
      else { variant = 'success'; title = 'Deployment complete'; desc = h('span', null, 'The cycle has been ', h('b', null, 'Deployed'), '.'); }
      return h('div', { className: 'cd-actionmsg' }, h(SectionMessage, { variant: variant, title: title }, desc));
    }

    // 프로세스 인디케이터 하단 — 분기 근거·액션을 상시 노출(단계가 바뀌어도 유지). 섹션 메시지와 별개.
    function branchBar() {
      var rv = reviewOutcome(), ctx = null;
      // 분기 근거(리뷰 결과·생략·재리뷰)만 담당. 계획일 미정 안내는 섹션 메시지가 담당한다.
      if (idx === 3 && rv === 'Recommend approval') ctx = { tone: 'ok', body: h('span', null, 'Review outcome: ', h('b', null, 'Recommend approval'), ' — request approval to move to the approval stage.') };
      else if (idx === 3 && reviewRound >= 2) ctx = { tone: 'warn', body: h('span', null, h('b', null, 'Re-review ' + reviewRound + 'Round'), ' in progress — record the outcome via meeting notes.') };
      else if (skipNext && idx === 1) ctx = { tone: 'ok', body: h('span', null, h('b', null, 'Conditional approval'), ' rework in progress — closing will proceed straight to approval, skipping re-review.') };
      else if (reReviewPending && (idx === 1 || idx === 2)) ctx = { tone: 'warn', body: h('span', null, h('b', null, '보완 후 재리뷰'), ' — rework and close, then review again.') };
      else if (reviewedSkip && idx >= 2) ctx = { tone: 'ok', body: h('span', null, h('b', null, 'Conditional approval'), ' to skip re-review.') };
      if (!ctx) return null;
      return h('div', { className: 'cd-branch cd-branch--' + ctx.tone },
        h('span', { className: 'cd-branch__ic' }, h('svg', { className: 'i16', 'aria-hidden': 'true' }, h('use', { href: '#i-status-' + (ctx.tone === 'warn' ? 'warning' : 'information') }))),
        h('span', { className: 'cd-branch__txt' }, ctx.body),
        ctx.action ? h(Button, { variant: 'tertiary', size: 'sm', iconLeft: 'refresh', onClick: ctx.action.run }, ctx.action.label) : null);
    }

    // ── 워크플로 라인 버튼 정의 ──
    var rv = reviewOutcome();
    var lineDefs = [
      { label: 'Announce schedule', icon: 'i-megaphone', on: idx === 0 && !planPending, run: function () { setSheet({ type: 'schedule', mode: 'notice' }); } },
      { label: 'Close authoring', icon: '', on: idx === 1 && hundred && !planPending, run: function () { setSheet({ type: 'close' }); } },
      reviewedSkip
        ? { label: 'Move to approval stage', icon: '', on: idx === 2, run: enterApprovalSkip }
        : { label: 'Convene review', icon: 'i-megaphone', on: idx === 2, run: function () { setSheet({ type: 'review', mode: 'notice' }); } },
      (idx === 3 && rv !== 'Recommend approval')
        ? { label: 'Register meeting notes', icon: 'i-comment', on: idx === 3, run: function () { setTab('review'); setSheet({ type: 'minute-add' }); } }
        : { label: 'Move to approval stage', icon: '', on: idx === 3 && rv === 'Recommend approval', run: advance },
      { label: 'Request approval', icon: '', on: idx === 4, run: function () { setModal('approve'); } }
    ];
    // 현재 단계 인라인 트리거 — 화면당 하나. 계획 미수립이면 'Set schedule'(팝오버 인라인 편집 순차 유도), 아니면 단계 전환 액션(lineDefs[idx]).
    function firstUnsetPlan() { for (var k = 1; k <= 5; k++) { if (!plans[k]) return k; } return 1; }
    // 노드 팝오버 — 열기(보기) / 인라인 계획일 편집(사이드시트 없이 그 자리에서)
    function openNodeView(i) { setOpenNode(i); setEditNode(null); }
    function startEdit(i) { setEditNode(i); setEditVal(plans[i] || ''); }
    function cancelEdit() { setEditNode(null); }
    function savePlan(i, val) {
      if (!val) { toast('Select a date'); return; }
      var prev = plans[i];
      if (prev && prev !== val && !planPending) { setConfirmPlan({ i: i, val: val, prev: prev }); setConfirmReason(''); return; }
      applyPlanChange(i, val, prev, '');
    }
    function applyPlanChange(i, val, prev, reason) {
      setPlanAt(i, val);
      if (prev && prev !== val) logHistory({ kind: 'plan', label: STAGES[i] + ' planned date', oldV: prev, newV: val, reason: reason || 'No reason entered' });
      if (idx >= 1 && !planPending && prev && prev !== val) setReannPending(true);   // 공지 완료(작성 단계 진입) 이후 계획일 변경만 재공지 대상. 생성 단계(공지 전)는 자유 수정.
      var N = plans.slice(); N[i] = val;
      var stillPending = ![1, 2, 3, 4, 5].every(function (k) { return N[k]; });
      if (planPending && stillPending) {   // 최초 수립 중이면 다음 미설정 단계로 자동 이동
        for (var k = 1; k <= 5; k++) { if (!N[k]) { setEditNode(k); setEditVal(''); setOpenNode(k); return; } }
      }
      setEditNode(null); setOpenNode(null);
    }
    function confirmPlanChange() { if (!confirmPlan) return; applyPlanChange(confirmPlan.i, confirmPlan.val, confirmPlan.prev, confirmReason.trim()); setConfirmPlan(null); }
    var cancelPlanChange = useCallback(function () { setConfirmPlan(null); }, []);
    var curCta;
    if (idx >= 5) curCta = deployed ? null : { label: 'Deploy', icon: 'i-check-mark', on: true, run: function () { setModal('deploy'); } };
    else if (planPending) curCta = null;   // 계획 미수립 CTA 제거 — 스태퍼 노드 클릭(팝오버 인라인 편집)과 중복. 상단 배너가 안내.
    else if (reannPending) curCta = { label: 'Re-notify schedule', icon: 'i-megaphone', on: true, run: function () { setSheet({ type: 'schedule', mode: 'renotice' }); } };
    else { var _ld = lineDefs[idx]; curCta = _ld ? { label: _ld.label, icon: _ld.icon, run: _ld.run, on: _ld.on, gate: idx === 1 ? 'Can be closed once completion reaches 100%' : 'Cannot proceed yet' } : null; }

    // ── 헤더 더보기 메뉴 ──
    var moreMenu = h(Menu, { align: 'end', width: 220,
      trigger: h(Tooltip, { label: 'More', position: 'bottom' }, h(Button, { variant: 'ghost', size: 'md', iconOnly: 'show-more-horizontal', 'aria-label': 'More' })),
      items: [ { label: 'Revert to previous stage', icon: 'refresh', disabled: idx <= 0, onSelect: function () { setModal('revert'); } }, { label: 'Delete cycle', icon: 'delete', danger: true, disabled: idx >= 5, onSelect: function () { setModal('delete'); } } ] });

    // 회차 전환(이전 회차 되돌아보기) — 지난 리뷰 회차 스냅샷이 있으면 스텝퍼 카드 안에 전환 컨트롤 노출
    var viewingPast = viewRound != null && pastRounds[viewRound];
    var pastData = viewingPast ? pastRounds[viewRound] : null;
    var roundSwitcher = pastRounds.length ? h('div', { className: 'cd-wf__rounds' },
      h('span', { className: 'cd-wf__rounds-lb font-label-sm' }, 'Round'),
      h('div', { className: 'seg seg-sm', role: 'tablist' },
        pastRounds.map(function (r, i) { return h('button', { key: i, type: 'button', role: 'tab', 'aria-selected': viewRound === i ? 'true' : 'false', className: 'seg-item' + (viewRound === i ? ' is-selected' : ''), onClick: function () { setViewRound(i); } }, r.round + 'Round'); }),
        h('button', { type: 'button', role: 'tab', 'aria-selected': viewRound == null ? 'true' : 'false', className: 'seg-item' + (viewRound == null ? ' is-selected' : ''), onClick: function () { setViewRound(null); } }, 'Current'))) : null;
    var pastBanner = viewingPast ? h('div', { className: 'cd-branch cd-branch--warn' },
      h('span', { className: 'cd-branch__ic' }, h('svg', { className: 'i16', 'aria-hidden': 'true' }, h('use', { href: '#i-status-information' }))),
      h('span', { className: 'cd-branch__txt' }, h('b', null, pastData.round + 'Round history'), ' · Viewing a past round (read-only). Outcome ', h('b', null, pastData.verdict || '—')),
      h(Button, { variant: 'tertiary', size: 'sm', iconLeft: 'arrow-right', onClick: function () { setViewRound(null); } }, 'Back to current')) : null;
    var stepperEl = h(Stepper, {
      idx: viewingPast ? 3 : idx,
      deployed: !viewingPast && deployed,
      plans: viewingPast ? pastData.plans : plans,
      actual: viewingPast ? pastData.actual : actual,
      reviewedSkip: viewingPast ? false : (reviewedSkip || skipNext),
      reviewRound: viewingPast ? pastData.round : reviewRound,
      pastVerdict: viewingPast ? pastData.verdict : null,
      planPending: viewingPast ? false : planPending, readOnly: !!viewingPast,
      curCta: viewingPast ? null : curCta,
      openNode: openNode, onNode: openNodeView, toast: toast,
      editNode: viewingPast ? null : editNode, editVal: editVal, setupSeq: !viewingPast && planPending,
      onEdit: startEdit, onEditChange: setEditVal, onSavePlan: savePlan, onCancelEdit: cancelEdit,
      rounds: roundSwitcher, branch: viewingPast ? pastBanner : branchBar() });

    var TABS = [ { value: 'status', label: 'Status' }, { value: 'review', label: 'Meeting notes' }, { value: 'history', label: 'Change history' } ];

    return h('div', { className: 'app has-topbar' },
      h((window.ELMShell || {}).TopBar, { onBrand: function () { delayNav('ELM home.html'); } }),
      h(Rail, { navKey: navKey, onNav: setNavKey }),
      h((window.ELMShell || {}).SideRail, { module: 'roadmap', active: { key: 'cycles' } }),
      h('div', { className: 'main' }, h('main', { className: 'scroll' }, h('div', { className: 'cd-wrap' },
        h('header', { className: 'cd-head' },
          h('div', { className: 'cd-head__main' },
            h('div', { className: 'cd-head__titlerow' }, h('h1', { className: 'cd-head__title font-heading-md' }, REC.name)),
            h('div', { className: 'cd-head__meta' },
              (function () { var st = deployed ? { l: 'Done', t: 'success' } : (idx === 0 && planPending) ? { l: 'Planned', t: 'neutral' } : ((function () { var p = plans[idx]; var dd = p ? ddayInfo(p) : null; return dd && dd.over; })()) ? { l: 'Delayed', t: 'danger' } : { l: 'In Progress', t: 'primary' }; return h(Badge, { variant: 'ghost', tone: st.t, className: 'is-emphasis' }, st.l); })(),
              !deployed && plans[5] ? (function () { var dd = ddayInfo(plans[5]); if (!dd) return null; var days = parseInt(dd.txt.replace(/[^0-9]/g, ''), 10) || 0; var tone = dd.over ? 'danger' : (dd.txt === 'D-DAY' || days <= 7) ? 'warning' : 'success'; return h(Badge, { tone: tone, className: 'is-emphasis' }, dd.txt); })() : null,
              h('span', { className: 'cd-head__div' }),
              h(Badge, { tone: 'neutral', className: 'is-emphasis' }, REC.product + ' · ' + REC.no + '차'),
              h('span', { className: 'cd-head__div' }),
              h('span', null, 'Coordinator ', h('b', null, REC.clerk), ' Pro'))),
          h('div', { className: 'cd-head__act' }, moreMenu)),
        stepperEl,
        actionMsg(),
        h('div', { className: 'cd-tabs tab-line' }, h(Tabs, { tabs: TABS, value: tab, onChange: setTab })),
        tab === 'status' ? h('section', { className: 'cd-panel' },
          h(Gate, { t: t, notStarted: idx === 0 || (idx === 1 && t.done === 0) }),
          h('div', { className: 'cd-tools' },
            h('div', { className: 'cd-tools__left' },
              h(Button, { variant: 'tertiary', size: 'md', iconLeft: 'email', onClick: openNudge }, 'Reminder email'),
              h('div', { className: 'cd-filter' },
                h(Button, { variant: 'tertiary', size: 'md', iconLeft: 'filter', selected: fopen || filterActive, 'aria-haspopup': 'true', 'aria-expanded': String(fopen), onClick: function () { setFopen(!fopen); } }, 'Filter'),
                fopen ? h('div', { className: 'cd-filter__scrim', onClick: function () { setFopen(false); } }) : null,
                fopen ? h('div', { className: 'cd-filter__panel', role: 'dialog', 'aria-label': 'Status filter' },
                  h('span', { className: 'cd-fscope font-label-sm' }, 'Item'),
                  FGROUPS.slice(0, 3).map(function (f) {
                    var sel = filters[f.key], none = sel.length === 0;
                    return h('div', { className: 'cd-fgroup', key: f.key },
                      h('span', { className: 'cd-fgroup__lb' }, f.label),
                      h('div', { className: 'chip-group' },
                        h(Chip, { selected: none, onClick: function () { setFilters(function (F) { var N = Object.assign({}, F); N[f.key] = []; return N; }); } }, 'All'),
                        f.opts.map(function (o) { var on = sel.indexOf(o) >= 0; return h(Chip, { key: o, selected: on, onClick: function () { toggleFilter(f.key, o); } }, o); })));
                  }),
                  h('div', { className: 'cd-fsep' }),
                  h('span', { className: 'cd-fscope font-label-sm' }, 'Process'),
                  FGROUPS.slice(3).map(function (f) {
                    var sel = filters[f.key], none = sel.length === 0;
                    return h('div', { className: 'cd-fgroup', key: f.key },
                      h('span', { className: 'cd-fgroup__lb' }, f.label),
                      h('div', { className: 'chip-group' },
                        h(Chip, { selected: none, onClick: function () { setFilters(function (F) { var N = Object.assign({}, F); N[f.key] = []; return N; }); } }, 'All'),
                        f.opts.map(function (o) { var on = sel.indexOf(o) >= 0; return h(Chip, { key: o, selected: on, onClick: function () { toggleFilter(f.key, o); } }, o); })));
                  })) : null),
              filterActive ? h('div', { className: 'cd-fpills' },
                FGROUPS.map(function (f) { return filters[f.key].map(function (v) { return h(Chip, { key: f.key + v, type: 'removable', className: 'cd-pill', onRemove: function () { toggleFilter(f.key, v); } }, h('span', { className: 'cd-pill__lb' }, f.label), v); }); }),
                h(Button, { variant: 'ghost', size: 'sm', iconLeft: 'refresh', className: 'cd-fclear', onClick: clearFilters }, 'Reset')) : null),
            h('div', { className: 'cd-tools__right' },
              (idx === 0 || (idx === 1 && t.done === 0)) ? null : h('span', { className: 'font-label-sm', style: { color: 'var(--text-gray-subtlest)' } }, shownItemCount() + ' items'))),
          h(ProcTable, { proc: proc, order: procOrder, sort: sort, onSort: onSort, openSet: openSet, onToggle: toggleProc, onToggleAll: toggleAllProc, onDone: markDone, onOpenItem: function (pi, si, ii) { setSheet({ type: 'item-change', pi: pi, si: si, ii: ii }); }, match: itemMatch, procMatch: procMatch, itemActive: itemActive, filterActive: filterActive, notStarted: idx === 0 || (idx === 1 && t.done === 0) })
        ) : null,
        tab === 'review' ? h('section', { className: 'cd-panel' },
          h('div', { className: 'cd-tools' },
            h('div', { className: 'cd-tools__left' }, h('span', { className: 'font-label-md is-emphasis', style: { color: 'var(--text-gray-base)' } }, 'Meeting notes · approval log'), h('span', { className: 'font-label-sm', style: { color: 'var(--text-gray-subtlest)' } }, 'Records review and approval meeting outcomes')),
            h('div', { className: 'cd-tools__right' }, h(Button, { variant: 'secondary', size: 'md', iconLeft: 'add', onClick: function () { setSheet({ type: 'minute-add' }); } }, 'Register meeting notes'))),
          h(MinutesTable, { minutes: minutes, onOpen: function (i) { setSheet({ type: 'minute-detail', idx: i }); } })
        ) : null,
        tab === 'history' ? h('section', { className: 'cd-panel' }, h('div', { className: 'cd-st', style: { padding: 'var(--space-6)' } }, h(HistoryTL, { history: history }))) : null
      ))),
      // 시트/모달/토스트
      h(Sheets, { sheet: sheet, setSheet: setSheet, idx: idx, proc: proc, minutes: minutes, setMinutes: setMinutes,
        advance: advance, closeAdvance: closeAdvance, applySchedule: applySchedule, applyPlan: applyPlan, toast: toast, curStart: curStart, curEnd: curEnd, plans: plans, t: t, skipNext: skipNext,
        logHistory: logHistory, reviewOutcome: reviewOutcome, onReviewResult: onReviewResult }),
      h(Dialogs, { modal: modal, setModal: setModal, idx: idx, advance: advance, doDeploy: doDeploy, proc: proc, revert: revert, toast: toast, logHistory: logHistory, latestReviewMinute: latestReviewMinute, reviewOutcome: reviewOutcome, onDelete: function () { if (window.ELMCycles) window.ELMCycles.removeCreated(REC.product + '-' + REC.no); location.href = href('operator-cycles.html'); } }),
      toastMsg ? h('div', { className: 'toast is-in', id: 'cdToast' }, h('svg', { className: 'toast-icon i16', 'aria-hidden': 'true' }, h('use', { href: '#i-check-circle' })), h('span', { className: 'toast-msg' }, toastMsg)) : null,
      confirmPlan ? h(Modal, { open: true, onClose: cancelPlanChange, size: 'sm', title: 'Change the planned date?',
        footer: h('div', { style: { display: 'flex', gap: 'var(--space-4)' } }, h(Button, { variant: 'ghost', size: 'md', onClick: cancelPlanChange }, 'Cancel'), h(Button, { variant: 'secondary', size: 'md', onClick: confirmPlanChange }, 'Change')) },
        h('p', { className: 'cd-modal-msg font-body-md' }, h('b', null, STAGES[confirmPlan.i]), ' planned date to ', h('b', null, confirmPlan.prev), ' → ', h('b', null, confirmPlan.val), '. Owners may need to be notified.'),
        h('div', { className: 'fld', style: { marginTop: 'var(--space-5)' } }, h('label', { className: 'fl font-label-sm' }, 'Reason'), h(Input, { value: confirmReason, onChange: setConfirmReason, placeholder: 'e.g. Equipment delivery delay' }))) : null,
      nudge ? h(Modal, { open: true, onClose: function () { setNudge(null); }, size: 'lg', title: 'Authoring reminder email',
        footerLeft: h('span', { className: 'font-label-sm', style: { color: 'var(--text-gray-subtle)' } }, nudge.sel.length + ' selected'),
        footer: h(React.Fragment, null,
          h(Button, { variant: 'ghost', size: 'md', onClick: function () { setNudge(null); } }, 'Cancel'),
          h(Button, { variant: 'secondary', size: 'md', onClick: sendNudge }, 'Send')) },
        h('div', { className: 'cd-nudge__body' },
          h('div', { className: 'cd-nudge__col' },
            h('p', { className: 'cd-nudge__lead font-body-md' }, 'This owner has ', h('b', null, 'Drafting'), ' remaining items in their processes. Confirm recipients and send the email.'),
            h('div', { className: 'cd-nudge__list' }, nudgeRecipients().map(function (r) {
              return h('label', { className: 'cd-nudge__row' + (nudge.sel.indexOf(r.lead) < 0 ? ' is-off' : ''), key: r.lead },
                h(Checkbox, { size: 'sm', checked: nudge.sel.indexOf(r.lead) >= 0, onChange: function () { toggleNudge(r.lead); } }),
                h('div', { className: 'cd-nudge__who' },
                  h('span', { className: 'cd-nudge__nm' }, r.lead, r.title ? h('span', { className: 'cd-nudge__tt' }, r.title) : null),
                  h('span', { className: 'cd-nudge__pr' }, r.procs.join(' · '))),
                h('span', { className: 'cd-nudge__cnt' }, h(Badge, { variant: 'ghost', tone: 'warning', className: 'is-emphasis' }, 'Drafting ' + r.wip)));
            }))),
          h('div', { className: 'cd-nudge__col cd-nudge__col--msg' },
            h('label', { className: 'cd-nudge__msglb font-label-sm' }, 'Email content'),
            h(Textarea, { value: nudge.body, rows: 14, onChange: function (e) { var v = e && e.target ? e.target.value : e; setNudge(function (N) { return N ? Object.assign({}, N, { body: v }) : N; }); } })))
      ) : null
    );
  }

  // ── 회의록 테이블 (DataTable) ──
  function MinutesTable(props) {
    var M = props.minutes;
    if (!M.length) return h('div', { className: 'cd-st' }, h('div', { className: 'cd-min__empty' }, 'No meeting notes yet. Record the outcome of the meeting.'));
    function resultBdg(r) { if (!r) return h('span', { className: 'dt-subtlest' }, '—'); var tone = (r === 'Recommend approval' || r === 'Conditional approval') ? 'success' : 'warning'; return h(Badge, { variant: 'ghost', tone: tone, className: 'is-emphasis' }, r); }
    var cols = [
      { key: 'title', header: 'Meeting', render: function (m) { return h('span', { className: 'font-body-md' }, m.title); } },
      { key: 'result', header: 'Outcome', width: 132, render: function (m) { return resultBdg(m.result); } },
      { key: 'date', header: 'Meeting date', width: 124, subtle: true },
      { key: 'author', header: 'Author', width: 220, render: function (m) { return personLine(m.author); } }
    ];
    return h('div', { className: 'cd-st' }, h(DataTable, { className: 'cd-mintbl', columns: cols, rows: M, rowKey: function (m, i) { return i; }, onRowClick: function (m, i) { props.onOpen(i); } }));
  }

  // ── 시트(SideSheet, 조회 전용) 회의록 상세·변경분 상세 / 모달(Modal, 신규 생성·발송) 회의록 등록·일정 공지 ──
  function Sheets(props) {
    var sheet = props.sheet, close = function () { props.setSheet(null); };
    var open = !!sheet;
    var type = sheet && sheet.type;

    // 공통 상태
    var s_to = useState(TO_DEFAULT), to = s_to[0], setTo = s_to[1];
    var s_cc = useState([]), cc = s_cc[0], setCc = s_cc[1];
    var s_att = useState(ATT_DEFAULT), att = s_att[0], setAtt = s_att[1];
    var s_date = useState(''), date = s_date[0], setDate = s_date[1];
    var s_time = useState('14:00'), time = s_time[0], setTime = s_time[1];
    var s_place = useState('본관 3층 회의실 A · 온라인(Teams) 병행'), place = s_place[0], setPlace = s_place[1];
    var s_body = useState(''), body = s_body[0], setBody = s_body[1];
    var s_touched = useState(false), touched = s_touched[0], setTouched = s_touched[1];
    var s_title = useState(''), mTitle = s_title[0], setMTitle = s_title[1];
    var s_note = useState(''), mNote = s_note[0], setMNote = s_note[1];
    var s_rv = useState('Recommend approval'), rvSel = s_rv[0], setRvSel = s_rv[1];
    var s_minEdit = useState(false), minEdit = s_minEdit[0], setMinEdit = s_minEdit[1];

    var procN = props.proc.length, total = props.t.total;

    // 시트 열릴 때 초기화
    useEffect(function () {
      if (!sheet) return;
      setTo(TO_DEFAULT); setCc([]); setAtt(ATT_DEFAULT); setTouched(false); setRvSel('Recommend approval'); setMinEdit(false);
      if (type === 'schedule') { var planMode = sheet.mode === 'plan'; var P = props.plans || []; var st = TODAY, en = (P[1] || props.curEnd) || (planMode ? '' : '2026.07.03'); setDate(''); setBody((planMode && !en) ? '' : scheduleBody(CYCLE_NAME, procN, total, st, en)); setSchStart(st); setSchEnd(en); setSchP([P[2] || '', P[3] || '', P[4] || '', P[5] || '']); }
      else if (type === 'review') { var d = '2026.07.16'; setDate(d); setTime('14:00'); setPlace('본관 3층 회의실 A · 온라인(Teams) 병행'); setBody(reviewBody(CYCLE_NAME, procN, total, d, '14:00', '본관 3층 회의실 A · 온라인(Teams) 병행')); }
      else if (type === 'close') { setBody(closeBody(CYCLE_NAME, procN, props.t, props.curEnd)); }
      else if (type === 'minute-add') { setMTitle(''); setMNote(''); setDate('2026.06.21'); setTime('14:00'); setPlace('본관 3층 회의실 A · 온라인(Teams) 병행'); }
      else if (type === 'minute-detail') { var mm = props.minutes[sheet.idx]; if (mm) { setMTitle(mm.title); setMNote(mm.note === '—' ? '' : mm.note); setDate(mm.date); setTime(mm.time || '14:00'); setPlace(mm.place || '본관 3층 회의실 A · 온라인(Teams) 병행'); setAtt(mm.attendees || ATT_DEFAULT); if (mm.result) setRvSel(mm.result); } }
    }, [sheet]);

    var s_schStart = useState('2026.03.02'), schStart = s_schStart[0], setSchStart = s_schStart[1];
    var s_schEnd = useState('2026.07.03'), schEnd = s_schEnd[0], setSchEnd = s_schEnd[1];
    var s_schP = useState(['', '', '', '']), schP = s_schP[0], setSchP = s_schP[1];   // [마감, 리뷰, 승인, 배포] 계획일 (plan 모드 전용)
    function setSchPi(i, v) { setSchP(function (A) { var N = A.slice(); N[i] = v; return N; }); }

    if (!open) return null;

    // ── 항목 변경분 상세(읽기) — 이번 차수에 바뀐 내용만 ──
    if (type === 'item-change') {
      var pit = props.proc[sheet.pi]; if (!pit) return null;
      var pset = pit.sets[sheet.si]; if (!pset) return null;
      var iit = pset.items[sheet.ii]; if (!iit) return null;
      var chg = itemChange(pit.name, iit);
      var isNew = iit.kind === '신규';
      function cmeta(label, val) { return h('div', { className: 'ss-proplist__f' }, h('span', { className: 'ss-proplist__k font-label-sm' }, label), h('span', { className: 'ss-proplist__v font-label-md is-emphasis' }, val)); }
      var bodyEls = [];
      if (iit.kind === '수정') {
        bodyEls.push(h('section', { className: 'ss-section', key: 'diff' },
          h('h3', { className: 'ss-section__title' }, 'Changed item'),
          h('div', { className: 'cd-chg__list' }, chg.diffs.map(function (d, i) {
            return h('div', { className: 'cd-chg__row', key: i },
              h('span', { className: 'cd-chg__field font-label-sm' }, d.f),
              h('span', { className: 'cd-chg__diff' },
                h('span', { className: 'cd-chg__before font-label-md' }, d.a),
                h('svg', { className: 'cd-chg__arrow i12', 'aria-hidden': 'true' }, h('use', { href: '#i-arrow-right' })),
                h('span', { className: 'cd-chg__after font-label-md is-emphasis' }, d.b)));
          }))));
        bodyEls.push(h('section', { className: 'ss-section', key: 'reason' },
          h('h3', { className: 'ss-section__title' }, 'Reason for change'),
          h('p', { className: 'cd-mindet__note font-body-md' }, chg.reason)));
      } else if (isNew) {
        bodyEls.push(h('section', { className: 'ss-section', key: 'spec' },
          h('h3', { className: 'ss-section__title' }, 'Key spec'),
          h('div', { className: 'cd-chg__list' }, chg.specs.map(function (s, i) {
            return h('div', { className: 'cd-chg__row', key: i },
              h('span', { className: 'cd-chg__field font-label-sm' }, s.f),
              h('span', { className: 'cd-chg__after font-label-md is-emphasis' }, s.v));
          }))));
      } else {
        bodyEls.push(h('section', { className: 'ss-section', key: 'reason' },
          h('h3', { className: 'ss-section__title' }, 'Reason for exclusion'),
          h('p', { className: 'cd-mindet__note font-body-md' }, chg.reason)));
      }
      return h(SideSheet, { open: true, onClose: close, title: isNew ? 'View details' : 'Change details', width: 'var(--sheet-w-std)', className: 'is-modeless', closeOnOverlay: false,
        footer: h('div', { style: { display: 'flex', gap: 'var(--space-4)' } },
          iit.kind === '수정' ? h(Button, { variant: 'ghost', size: 'md', onClick: function () { setSheet({ type: 'item-detail', pi: sheet.pi, si: sheet.si, ii: sheet.ii }); } }, 'View all details') : null,
          h(Button, { variant: 'ghost', size: 'md', onClick: close }, 'Close')) },
        h('article', { className: 'cd-mindet' },
          h('header', { className: 'cd-mindet__head' },
            h('h2', { className: 'cd-mindet__title font-heading-md' }, iit.name),
            h('div', { className: 'cd-mindet__badges' },
              h(Badge, { variant: 'default', tone: iit.kind === '제외' ? 'neutral' : iit.kind === '신규' ? 'primary' : 'warning' }, iit.kind),
              h(Badge, { variant: 'ghost', tone: iit.done ? 'success' : 'warning', className: 'is-emphasis' }, iit.done ? 'Completed' : 'Drafting'))),
          h('div', { className: 'ss-section' }, h('h3', { className: 'ss-section__title' }, 'Basic info'), h('div', { className: 'ss-proplist' }, cmeta('Category', pset.type), cmeta('Process', pit.name), cmeta('Owner', chg.author), cmeta('Changed on', chg.date))),
          h('div', { className: 'cd-chg__body' }, bodyEls)));
    }

    // ── 항목 전체 상세(읽기) — 수정 항목의 변경 내용 시트에서 "전체 상세보기"로 진입 ──
    if (type === 'item-detail') {
      var pit2 = props.proc[sheet.pi]; if (!pit2) return null;
      var pset2 = pit2.sets[sheet.si]; if (!pset2) return null;
      var iit2 = pset2.items[sheet.ii]; if (!iit2) return null;
      var chg2 = itemChange(pit2.name, iit2);
      var specRows = chg2.diffs ? chg2.diffs.map(function (d) { return { f: d.f, v: d.b }; }) : (chg2.specs || []);
      function cmeta2(label, val) { return h('div', { className: 'ss-proplist__f' }, h('span', { className: 'ss-proplist__k font-label-sm' }, label), h('span', { className: 'ss-proplist__v font-label-md is-emphasis' }, val)); }
      return h(SideSheet, { open: true, onClose: close, title: 'View all details', width: 'var(--sheet-w-std)', className: 'is-modeless', closeOnOverlay: false, footer: h(Button, { variant: 'ghost', size: 'md', onClick: close }, 'Close') },
        h('article', { className: 'cd-mindet' },
          h('header', { className: 'cd-mindet__head' },
            h('h2', { className: 'cd-mindet__title font-heading-md' }, iit2.name),
            h('div', { className: 'cd-mindet__badges' },
              h(Badge, { variant: 'default', tone: iit2.kind === '제외' ? 'neutral' : iit2.kind === '신규' ? 'primary' : 'warning' }, iit2.kind),
              h(Badge, { variant: 'ghost', tone: iit2.done ? 'success' : 'warning', className: 'is-emphasis' }, iit2.done ? 'Completed' : 'Drafting'))),
          h('div', { className: 'ss-section' }, h('h3', { className: 'ss-section__title' }, 'Basic info'), h('div', { className: 'ss-proplist' }, cmeta2('Category', pset2.type), cmeta2('Process', pit2.name), cmeta2('Owner', chg2.author), cmeta2('Changed on', chg2.date))),
          h('div', { className: 'ss-section' },
            h('h3', { className: 'ss-section__title' }, 'All specs'),
            h('div', { className: 'cd-chg__list' }, specRows.map(function (s, i) {
              return h('div', { className: 'cd-chg__row', key: i }, h('span', { className: 'cd-chg__field font-label-sm' }, s.f), h('span', { className: 'cd-chg__after font-label-md is-emphasis' }, s.v));
            })))));
    }
    if (type === 'minute-detail') {
      var m = props.minutes[sheet.idx]; if (!m) return null;
      function resultBdg2(r) { var tone = (r === 'Recommend approval' || r === 'Conditional approval') ? 'success' : 'warning'; return h(Badge, { variant: 'ghost', tone: tone, className: 'is-emphasis' }, r); }
      function meta(label, val) { return h('div', { className: 'ss-proplist__f' }, h('span', { className: 'ss-proplist__k font-label-sm' }, label), h('span', { className: 'ss-proplist__v font-label-md is-emphasis' }, val)); }
      function saveEdit() {
        var updated = Object.assign({}, m, { title: (mTitle || '').trim() || 'Untitled meeting notes', date: date || m.date, time: time, place: place, attendees: att.slice(), note: (mNote || '').trim() || '—' });
        if (m.result) updated.result = rvSel;
        var list = props.minutes.slice(); list[sheet.idx] = updated;
        props.setMinutes(list); close();
        if (props.toast) props.toast('Meeting notes updated');
      }
      if (!minEdit) {
        var attLines = (m.attendees || []).map(function (n) { return personLine(n); });
        return h(SideSheet, { open: true, onClose: close, title: 'Meeting notes detail', width: 'var(--sheet-w-std)', className: 'is-modeless', closeOnOverlay: false,
          footer: h('div', { style: { display: 'flex', gap: 'var(--space-4)', justifyContent: 'flex-end', width: '100%' } }, h(Button, { variant: 'ghost', size: 'md', onClick: close }, 'Close'), h(Button, { variant: 'secondary', size: 'md', onClick: function () { setMinEdit(true); } }, '수정')) },
          h('article', { className: 'cd-mindet' },
            h('header', { className: 'cd-mindet__head' },
              h('h2', { className: 'cd-mindet__title font-heading-md' }, m.title)),
            h('div', { className: 'ss-section' }, h('h3', { className: 'ss-section__title' }, 'Basic info'), h('div', { className: 'ss-proplist is-roomy' },
              meta('Meeting date', m.date + (dpWeekday(m.date) ? ' (' + dpWeekday(m.date) + ')' : '')),
              meta('Time', m.time || '—'),
              meta('Location', m.place || '—'),
              meta('Author', personLine(m.author)),
              h('div', { className: 'ss-proplist__f is-full' }, h('span', { className: 'ss-proplist__k font-label-sm' }, 'Attendees'), h('div', { className: 'ss-proplist__v font-label-md is-emphasis cd-mindet__att' }, attLines.map(function (line, i) { return h('div', { key: i }, line); }))),
              m.result ? h('div', { className: 'ss-proplist__f' }, h('span', { className: 'ss-proplist__k font-label-sm' }, 'Outcome'), h('div', { className: 'ss-proplist__v' }, resultBdg2(m.result))) : null)),
            h('div', { className: 'ss-section' }, h('h3', { className: 'ss-section__title' }, 'Meeting content'), h('p', { className: 'cd-mindet__note font-body-md' }, m.note))));
      }
      return h(SideSheet, { open: true, onClose: close, title: 'Edit meeting notes', width: 'var(--sheet-w-std)', className: 'is-modeless', closeOnOverlay: false,
        footer: h('div', { style: { display: 'flex', gap: 'var(--space-4)', justifyContent: 'flex-end', width: '100%' } }, h(Button, { variant: 'ghost', size: 'md', onClick: function () { setMinEdit(false); } }, 'Cancel'), h(Button, { variant: 'secondary', size: 'md', onClick: saveEdit }, 'Save')) },
        h('div', { className: 'cd-modalform' },
          fld('Title', true, h(Input, { value: mTitle, onChange: setMTitle })),
          h('div', { className: 'cd-frow' },
            fld('Meeting date', true, h(DatePicker, { value: date, onChange: function (d) { setDate(fmtD(d)); }, width: '100%' })),
            fld('Time', true, h(Select, { value: time, options: timeOptions(), onChange: setTime }))),
          h('div', { className: 'cd-frow' },
            fld('Location', true, h(Input, { value: place, onChange: setPlace })),
            m.result ? fld('Review outcome', true, h(Select, { value: rvSel, options: ['Recommend approval', 'Conditional approval', '보완 후 재리뷰'].map(function (r) { return { value: r, label: r }; }), onChange: setRvSel })) : null),
          h('div', { className: 'fld' },
            h('label', { className: 'fl font-label-sm' }, 'Attendees', h('span', { className: 'req' }, '*')),
            h('div', { className: 'cd-rcpt' },
              h('div', { className: 'cd-rcpt__line' }, h(PeoplePicker, { field: 'att', names: att, setNames: setAtt })))),
          fld('Meeting content', true, h(Textarea, { value: mNote, onChange: setMNote, rows: 10 }))));
    }

    // ── 회의록 등록 ──
    if (type === 'minute-add') {
      var stage = STAGES[props.idx];
      function save() {
        var rec = { date: date || '2026.06.21', time: time, place: place, title: (mTitle || '').trim() || 'Untitled meeting notes', stage: stage, author: 'Lee Ganza', attendees: att.slice(), note: (mNote || '').trim() || '—' };
        if (stage === 'Review') rec.result = rvSel;
        props.setMinutes([rec].concat(props.minutes));
        close();
        if (props.logHistory) props.logHistory({ kind: 'minute', label: rec.title });
        if (stage === 'Review' && props.onReviewResult) props.onReviewResult(rvSel);   // 결과 기록이 트리거 — 곳바로 분기 실행
      }
      return h(Modal, { open: true, onClose: close, size: 'lg', title: 'Register meeting notes',
        footer: h('div', { style: { display: 'flex', gap: 'var(--space-4)', justifyContent: 'flex-end', width: '100%' } }, h(Button, { variant: 'ghost', size: 'md', onClick: close }, 'Cancel'), h(Button, { variant: 'secondary', size: 'md', onClick: save }, 'Register')) },
        h('div', { className: 'cd-modalform' },
          fld('Title', true, h(Input, { value: mTitle, onChange: setMTitle, placeholder: 'e.g. Pre-deadline process review meeting' })),
          h('div', { className: 'cd-frow' },
            fld('Meeting date', true, h(DatePicker, { value: date, onChange: function (d) { setDate(fmtD(d)); }, width: '100%' })),
            fld('Time', true, h(Select, { value: time, options: timeOptions(), onChange: setTime }))),
          h('div', { className: 'cd-frow' },
            fld('Location', true, h(Input, { value: place, onChange: setPlace, placeholder: 'e.g. Main building, 3F, Room A' })),
            stage === 'Review'
              ? fld('Review outcome', true, h(Select, { value: rvSel, options: ['Recommend approval', 'Conditional approval', '보완 후 재리뷰'].map(function (r) { return { value: r, label: r }; }), onChange: setRvSel }), 'Approve / Conditional approval → approval stage · Rework then re-review → back to authoring')
              : null),
          h('div', { className: 'fld' },
            h('label', { className: 'fl font-label-sm' }, 'Attendees', h('span', { className: 'req' }, '*')),
            h('div', { className: 'cd-rcpt' },
              h('div', { className: 'cd-rcpt__line' }, h(PeoplePicker, { field: 'att', names: att, setNames: setAtt })))),
          fld('Meeting content', true, h(Textarea, { value: mNote, onChange: setMNote, rows: 10, placeholder: 'Enter decisions and follow-up actions' }))));
    }

    // ── 공지 시트 (schedule / review / close) ──
    var isRe = sheet.mode === 'renotice';
    var isPlan = sheet.mode === 'plan';   // 생성 단계: 공지 전 계획일 수립·자유 수정(공지·단계전환 없음)
    var titleMap = { schedule: isPlan ? (props.curStart ? 'Edit authoring schedule' : 'Set authoring schedule') : (isRe ? 'Re-announce authoring schedule (edited)' : 'Announce authoring schedule'), review: isRe ? 'Re-announce review schedule' : 'Convene review', close: 'Close authoring' };
    var bannerMap = {
      schedule: isPlan ? 'Sets the full schedule (planned dates) for each stage — authoring, closing, review, approval, deployment. Not yet announced; can be edited freely before announcement.' : (isRe ? 'Edit the authoring schedule and re-notify owners. The stage stays as authoring.' : 'Announcing the schedule moves the cycle from Created → Authoring stage.'),
      review: isRe ? 'Re-notify attendees of the current review schedule. The stage does not change.' : 'Sending the notice moves the cycle from Closing → Review stage.',
      close: null
    };
    function send() {
      if (isPlan) { if (!schStart || !schEnd || schP.some(function (d) { return !d; })) { props.toast('Enter all planned dates from authoring start through deployment'); return; } close(); props.applyPlan(schStart, schEnd, schP); props.toast('Planned dates set · start with schedule announcement'); return; }
      if (!to.length) return;
      close();
      if (type === 'schedule') { props.applySchedule(schStart, schEnd, isRe); if (!isRe && props.idx === 0) props.advance(); if (props.logHistory) props.logHistory({ kind: isRe ? 'renotice' : 'notice' }); props.toast((isRe ? 'Authoring schedule re-announced' : 'Authoring schedule announced') + ' · recipients ' + to.length + ' people' + (cc.length ? ' · Cc ' + cc.length + ' people' : '')); }
      else if (type === 'review') { if (!isRe && props.idx === 2) props.advance(); if (props.logHistory) props.logHistory({ kind: isRe ? 'review-recall' : 'review-call' }); props.toast((isRe ? 'Review schedule re-announced' : 'Review notice sent') + ' · recipients ' + to.length + ' people' + (cc.length ? ' · Cc ' + cc.length + ' people' : '')); }
      else if (type === 'close') { props.closeAdvance(); if (props.logHistory) props.logHistory({ kind: 'close-notice' }); props.toast('Authoring closed and notice sent · to ' + to.length + ' people' + (cc.length ? ' · Cc ' + cc.length + ' people' : '')); }
    }
    var sendLabel = isPlan ? 'Save schedule' : (type === 'close' ? 'Close authoring' : (isRe ? 'Send re-announcement' : 'Send announcement'));
    var bodyEls = [];
    if (bannerMap[type]) bodyEls.push(h(SectionMessage, { key: 'b', variant: type === 'close' ? 'warning' : 'info', title: type === 'close' ? 'Close authoring now?' : undefined }, type === 'close' ? h('span', null, 'Closing moves the cycle from ', h('b', null, 'Authoring → Closing'), ' stage, and owners are sent an authoring-deadline notice.') : bannerMap[type]));
    if (type === 'close' && !bannerMap[type]) {} // close banner handled below
    if (type === 'close') { bodyEls = [h(SectionMessage, { key: 'b', variant: 'warning', title: 'Close authoring now?' }, props.skipNext
      ? h('span', null, 'Since this is a conditional approval, closing will ', h('b', null, 'skip re-review'), ' and go straight to ', h('b', null, 'Approval'), ' stage; owners are sent an authoring-deadline notice.')
      : h('span', null, 'Closing moves the cycle from ', h('b', null, 'Authoring → Closing'), ' stage, and owners are sent an authoring-deadline notice.'))]; }
    if (type === 'schedule') {
      bodyEls.push(h('div', { className: 'cd-frow', key: 'r' },
        fld('작성 시작일', false, h(DatePicker, { value: schStart, disabled: true, width: '100%' }), 'Automatically set to today, the notice send time.'),
        fld('작성 마감일', true, h(DatePicker, { value: schEnd, onChange: function (d) { setSchEnd(fmtD(d)); if (!touched) setBody(scheduleBody(CYCLE_NAME, procN, total, schStart, fmtD(d))); }, width: '100%' }))));
      if (isPlan) {
        bodyEls.push(h('div', { className: 'cd-frow', key: 'p1' },
          fld('Planned deadline', true, h(DatePicker, { value: schP[0], onChange: function (d) { setSchPi(0, fmtD(d)); }, width: '100%' })),
          fld('Planned review date', true, h(DatePicker, { value: schP[1], onChange: function (d) { setSchPi(1, fmtD(d)); }, width: '100%' }))));
        bodyEls.push(h('div', { className: 'cd-frow', key: 'p2' },
          fld('Planned approval date', true, h(DatePicker, { value: schP[2], onChange: function (d) { setSchPi(2, fmtD(d)); }, width: '100%' })),
          fld('Planned deployment date', true, h(DatePicker, { value: schP[3], onChange: function (d) { setSchPi(3, fmtD(d)); }, width: '100%' }))));
      }
    } else if (type === 'review') {
      bodyEls.push(h('div', { className: 'cd-frow', key: 'r' },
        fld('Date', true, h(DatePicker, { value: date, onChange: function (d) { setDate(fmtD(d)); if (!touched) setBody(reviewBody(CYCLE_NAME, procN, total, fmtD(d), time, place)); }, width: '100%' })),
        fld('Time', true, h(Select, { value: time, options: timeOptions(), onChange: function (v) { setTime(v); if (!touched) setBody(reviewBody(CYCLE_NAME, procN, total, date, v, place)); } })),
        fld('Location', true, h(Input, { value: place, onChange: function (v) { setPlace(v); if (!touched) setBody(reviewBody(CYCLE_NAME, procN, total, date, time, v)); } }))));
    }
    if (!isPlan) bodyEls.push(h('div', { key: 'rcpt' }, fld('To · Cc', true, recipients(to, setTo, cc, setCc), 'Cycle stakeholders were auto-filled as recipients. Both an email and a system notification will be sent.')));
    if (!isPlan) bodyEls.push(h('div', { key: 'body' }, fld('Notice body', true, h(Textarea, { value: body, onChange: function (v) { setBody(v); setTouched(true); }, rows: 14 }))));

    return h(Modal, { open: true, onClose: close, size: 'lg', title: titleMap[type],
      footer: h('div', { style: { display: 'flex', gap: 'var(--space-4)', justifyContent: 'flex-end', width: '100%' } }, h(Button, { variant: 'ghost', size: 'md', onClick: close }, 'Cancel'), h(Button, { variant: 'secondary', size: 'md', onClick: send }, sendLabel)) },
      h('div', { className: 'cd-modalform' }, bodyEls));
  }

  // ── 다이얼로그(Modal) — 되돌리기 · 승인 요청 ──
  function Dialogs(props) {
    var modal = props.modal, close = function () { props.setModal(null); };
    var s_appr = useState(APPROVER_DEFAULT), approver = s_appr[0], setApprover = s_appr[1];
    var s_noti = useState(NOTIFY_DEFAULT), notify = s_noti[0], setNotify = s_noti[1];
    var s_apprbody = useState(''), apprBody = s_apprbody[0], setApprBody = s_apprbody[1];
    useEffect(function () { if (modal === 'approve') setApprBody('[' + CYCLE_NAME + ' Equipment Roadmap] Approval request\n\nHello. ' + CYCLE_NAME + ' Requesting approval for the equipment changes.\nPlease review the outcome and key changes before approving.'); }, [modal]);
    // Equipment 변경 한 줄 요약 — 수정은 필드 변경(a→b), 신규는 도입 사유.
    function changeLine(procName, it) {
      var c = itemChange(procName, it);
      if (it.kind === '수정' && c.diffs && c.diffs.length) return c.diffs.map(function (d) { return d.f + ' ' + d.a + ' → ' + d.b; }).join(' · ');
      return c.reason || '';
    }
    if (modal === 'revert') {
      var prev = STAGES[props.idx - 1], cur = STAGES[props.idx];
      return h(Modal, { open: true, onClose: close, size: 'sm', title: 'Revert to previous stage', icon: 'refresh',
        footer: h('div', { style: { display: 'flex', gap: 'var(--space-4)' } }, h(Button, { variant: 'ghost', size: 'md', onClick: close }, 'Cancel'), h(Button, { variant: 'secondary', size: 'md', onClick: function () { props.revert(); close(); } }, 'Revert')) },
        h('p', { className: 'cd-modal-msg font-body-md' }, 'Currently ', h('b', null, cur), ' stage → ', h('b', null, prev), ' stage. Progress reverts and this is recorded in the change history.'));
    }
    if (modal === 'delete') {
      return h(Modal, { open: true, onClose: close, size: 'sm', title: 'Delete cycle', icon: 'status-warning', iconTone: 'danger',
        footer: h('div', { style: { display: 'flex', gap: 'var(--space-4)' } }, h(Button, { variant: 'ghost', size: 'md', onClick: close }, 'Cancel'), h(Button, { variant: 'error', size: 'md', onClick: function () { close(); props.onDelete(); } }, 'Delete')) },
        h('p', { className: 'cd-modal-msg font-body-md' }, h('b', null, CYCLE_NAME), ' will be deleted. Authored specs and history are deleted together and cannot be undone.'));
    }
    if (modal === 'deploy') {
      return h(Modal, { open: true, onClose: close, size: 'sm', title: 'Deploy now?', icon: 'check-mark',
        footer: h('div', { style: { display: 'flex', gap: 'var(--space-4)' } }, h(Button, { variant: 'ghost', size: 'md', onClick: close }, 'Cancel'), h(Button, { variant: 'primary', size: 'md', onClick: function () { close(); props.doDeploy(); } }, 'Deploy')) },
        h('p', { className: 'cd-modal-msg font-body-md' }, 'Deploying makes this visible to ', h('b', null, 'general users'), ', and this cycle will then move to the ', h('b', null, 'Done'), ' state.'));
    }
    if (modal === 'approve') {
      var rvo = props.reviewOutcome ? props.reviewOutcome() : '', minute = (props.latestReviewMinute && props.latestReviewMinute()) || null;
      var cnt = { 신규: 0, 수정: 0, 제외: 0 }, rows = [];
      (props.proc || []).forEach(function (p) { p.sets.forEach(function (s) { s.items.forEach(function (it) { cnt[it.kind] = (cnt[it.kind] || 0) + 1; if (s.type === '설비' && (it.kind === '신규' || it.kind === '수정')) rows.push({ proc: p.name, it: it }); }); }); });
      var totalCh = cnt.신규 + cnt.수정 + cnt.제외;
      return h(Modal, { open: true, onClose: close, size: 'lg', title: 'Request approval',
        footer: h('div', { style: { display: 'flex', gap: 'var(--space-4)' } }, h(Button, { variant: 'ghost', size: 'md', onClick: close }, 'Cancel'), h(Button, { variant: 'primary', size: 'md', onClick: function () { close(); props.advance(); if (props.logHistory) props.logHistory({ kind: 'approve-req' }); props.toast('Internal approval complete · moved to deployment stage'); } }, 'Request approval')) },
        h('div', { className: 'cd-appr' },
          h('div', { className: 'cd-appr__sec' },
            h('div', { className: 'cd-appr__hd' }, h('span', { className: 'cd-appr__title font-label-md' }, 'Approval line')),
            h('div', { className: 'cd-rcpt' },
              h('div', { className: 'cd-rcpt__line' }, h('span', { className: 'cd-rcpt__lb font-label-sm' }, 'Approval'), h(PeoplePicker, { field: 'appr', names: approver, setNames: setApprover })),
              h('div', { className: 'cd-rcpt__line' }, h('span', { className: 'cd-rcpt__lb font-label-sm' }, 'Notify'), h(PeoplePicker, { field: 'noti', names: notify, setNames: setNotify }))),
            h('div', { className: 'cd-appr__basis' },
              h('div', { className: 'cd-appr__basisrow' }, h('span', { className: 'k font-label-sm' }, 'Review outcome'), h('span', { className: 'v font-body-sm' }, rvo, minute ? h('span', { className: 'cd-appr__basismeta' }, ' (' + minute.date + ', ' + minute.title + ')') : null)))),
          h('div', { className: 'cd-appr__sec cd-appr__sec--merged' },
            h('div', { className: 'cd-appr__hd' }, h('span', { className: 'cd-appr__title font-label-md' }, 'Change summary')),
            h('div', { className: 'cd-appr__sum' },
              h('div', { className: 'cd-appr__stat' }, h('span', { className: 'cd-appr__statn is-new font-heading-sm' }, cnt.신규), h('span', { className: 'cd-appr__statk font-label-sm' }, '신규')),
              h('div', { className: 'cd-appr__stat' }, h('span', { className: 'cd-appr__statn font-heading-sm' }, cnt.수정), h('span', { className: 'cd-appr__statk font-label-sm' }, '수정')),
              h('div', { className: 'cd-appr__stat' }, h('span', { className: 'cd-appr__statn font-heading-sm' }, cnt.제외), h('span', { className: 'cd-appr__statk font-label-sm' }, '제외'))),
            h('div', { className: 'cd-appr__list' },
              rows.length ? rows.map(function (r, i) {
                return h('div', { className: 'cd-appr__row', key: i },
                  h('span', { className: 'bdg bdg-default ' + (r.it.kind === '신규' ? 'primary' : 'neutral') + ' font-label-sm cd-appr__kind' }, r.it.kind),
                  h('div', { className: 'cd-appr__rowmain' },
                    h('div', { className: 'cd-appr__rowtop' },
                      h('span', { className: 'cd-appr__iname font-body-md' }, r.it.name),
                      h('span', { className: 'cd-appr__pname font-label-sm' }, r.proc)),
                    h('span', { className: 'cd-appr__chg font-body-sm' }, changeLine(r.proc, r.it))));
              }) : h('div', { className: 'cd-appr__empty font-body-sm' }, 'No new or modified equipment'))),
          h('div', { className: 'cd-appr__sec' },
            h('div', { className: 'cd-appr__hd' }, h('span', { className: 'cd-appr__title font-label-md' }, 'Approval request body')),
            h(Textarea, { value: apprBody, rows: 6, onChange: function (e) { var v = e && e.target ? e.target.value : e; setApprBody(v); } }))));
    }
    return null;
  }

  function mount(el) {
    recompute();
    var root = ReactDOM.createRoot(el);
    if (ReactDOM.flushSync) ReactDOM.flushSync(function () { root.render(h(App)); });
    else root.render(h(App));
    return root;
  }
  if (window.ELMSPA && window.ELMSPA.register) {
    window.ELMSPA.register('cycle-detail', mount);
  } else {
    mount(document.getElementById('app'));
  }
})();
