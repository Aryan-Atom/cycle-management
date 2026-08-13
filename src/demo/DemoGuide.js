/* ELM 데모 가이드 — 역할별 시나리오 안내 + 모든 데모 컨트롤 통합(도크 단일 패널).
   · 실제 화면엔 없는 프로토타입 전용. spa.js 도크가 패널을 호스팅하고, 이 파일이 전부 렌더한다.
   · 상단: 역할 세그먼트(간사·일반·작성자) + 기간 토글(간사). → 역할이 여정 전체를 정한다.
   · 본문: 선택 역할의 시나리오(챕터 아코디언). 각 스텝은 안내문 + (있으면) 인라인 데모 액션 버튼.
   · 하단: 플로우 맵 · 처음부터(리셋). 진행은 스텝/맵 노드 클릭으로.
   · 강조(스포트라이트) 없음 — 안내문 + 실제 버튼 클릭으로 진행.
   · 양방향 동기화: 사용자가 실제 화면을 옮기거나 단계를 전진하면(elmstagechange) 포인터가 따라온다.
   · 포인터는 localStorage 저장(새로고침 유지). 역할이 바뀌면 그 시나리오 0번으로. */
(function () {
  var KEY = 'elmGuideStep';
  var CANON = 'Product A-8';

  // 데모 액션 라벨 · 소속 화면(버튼 활성 판정·안내용)
  var ACT_LABEL = { seedCycle: 'Fill sample data', cdFillDates: 'Fill planned dates', cdWriting: 'Fill 65% drafted', cdDone: 'All completed', rmEmpty: 'View empty screen', rmWriting: 'View drafting (sample)', rmDetailView: 'View details', rmDetailEdit: 'Edit details' };
  var ACT_SCENE = { seedCycle: 'create', cdFillDates: 'cycle-detail', cdWriting: 'cycle-detail', cdDone: 'cycle-detail', rmEmpty: 'product-roadmap', rmWriting: 'product-roadmap', rmDetailView: 'product-roadmap', rmDetailEdit: 'product-roadmap' };
  var SCENE_LABEL = { home: 'Home', cycles: 'Cycle Management', create: 'Open New Cycle', 'cycle-detail': 'Cycle Detail', 'product-roadmap': 'Equipment Roadmap', 'process-view': 'Process Roadmap', 'item-write': 'Item' };

  // ── Scenarios per role ──
  var SCEN = {
    'Coordinator': [
      { t: 'Open a cycle', steps: [
        { lb: 'Coordinator home', scene: 'home', d: 'This is the coordinator home. Click any step below or on the flow map to jump straight to that screen/stage.' },
        { lb: 'Open New Cycle', scene: 'create', d: 'A form to enter product, schedule, organization, and processes.' },
        { lb: 'Fill data', scene: 'create', act: 'seedCycle', d: 'Clicking this step fills the form with sample data at once.' },
        { lb: 'Create cycle', scene: 'create', act: 'createCycleNow', d: 'Clicking this step (same as "Create Cycle" on the action bar) creates the cycle and moves to the cycle management list. If the form is empty, it fills it with sample data first.' }
      ] },
      { t: 'Set schedule · Kick off', steps: [
        { lb: 'Open detail', scene: 'cycle-detail', st: 0, d: 'Clicking the cycle you just created in the list opens its detail. It is in the "Created" stage.' },
        { lb: 'Fill planned dates', scene: 'cycle-detail', st: 0, act: 'cdFillDates', d: 'Clicking this step fills the authoring-through-deployment planned dates based on today.' },
        { lb: 'Announce schedule → Authoring', scene: 'cycle-detail', st: 0, act: 'cdNotice', d: 'Clicking this step opens the "Announce Schedule" sheet. Sending it moves the cycle from Created → Authoring.' }
      ] },
      { t: 'Authoring', steps: [
        { lb: 'Start authoring (0%)', scene: 'cycle-detail', st: 1, act: 'cdWriteStart', d: 'The moment the notice was just sent — 0% completion, all new/modify/exclude items not yet authored.' },
        { lb: 'Authoring in progress (65%)', scene: 'cycle-detail', st: 1, act: 'cdWriting', d: 'Clicking this step fills completion to 65%.' },
        { lb: 'All completed', scene: 'cycle-detail', st: 1, act: 'cdDone', d: 'Clicking this step marks all items as completed (100%).' },
        { lb: 'Close authoring → Closing', scene: 'cycle-detail', st: 1, act: 'cdClose', d: 'Clicking this step opens the "Close Authoring" sheet. (At 100% completion) closing moves it from Authoring → Closing.' }
      ] },
      { t: 'Closing · Review', steps: [
        { lb: 'Convene review → Review', scene: 'cycle-detail', st: 2, act: 'cdReview', d: 'Clicking this step opens the "Convene Review" sheet. Sending it moves it from Closing → Review.' },
        { lb: 'Meeting notes · pick outcome', scene: 'cycle-detail', st: 3, act: 'cdMinute', d: 'Clicking this step opens the "Register Meeting Notes" sheet. Choosing a review outcome determines the next path.' }
      ] },
      { t: 'Review outcome branch', branch: true, steps: [
        { lb: 'Recommend approval (main)', scene: 'cycle-detail', st: 3, note: 'Main', d: 'Review outcome "Recommend approval" → proceeds straight to the approval stage. (main path)' },
        { lb: 'Conditional approval', scene: 'cycle-detail', st: 3, note: 'Branch', d: '"Conditional approval" → returns to authoring for rework. Closing afterward skips re-review and goes straight to approval.' },
        { lb: 'Rework then re-review', scene: 'cycle-detail', st: 3, note: 'Branch', d: '"Rework then re-review" → returns to authoring for rework, then goes through review again. Review rounds accumulate.' }
      ] },
      { t: 'Approval · Deployment', steps: [
        { lb: 'Request approval → Deployment', scene: 'cycle-detail', st: 4, act: 'cdApprove', d: 'Clicking this step opens the "Request Approval" window. Approving completes the move from Approval → Deployed.' },
        { lb: 'Deployment complete', scene: 'cycle-detail', st: 5, d: 'Deployment complete! Use "Start Over" below to try a new cycle again.' }
      ] }
    ],
    'Member': [
      { t: 'My tasks · View', steps: [
        { lb: 'Member home', scene: 'home', d: 'The member (view-only) home — check your tasks and updates.' },
        { lb: 'My process roadmap', scene: 'product-roadmap', q: 'p=' + encodeURIComponent('Product A') + '&proc=' + encodeURIComponent('Process A-3'), d: 'Click your assigned process (Process A-3) under "My Roadmap" in the sidebar to view the roadmap. Click an item to see its spec. (view only)' }
      ] },
      { t: 'Process without permission', steps: [
        { lb: 'Open a process without permission', scene: 'product-roadmap', q: 'p=' + encodeURIComponent('Product A') + '&proc=' + encodeURIComponent('Process A-6'), d: 'Opening a process you are not assigned to (Process A-6) shows a "You do not have permission to view" screen. From here you can go straight to "Request Permission" or "Check in My Permissions".' },
        { lb: 'Go to My Permissions', scene: 'my-permissions', d: 'Enter "My Permissions" via the top-right GNB utility (or "Check in My Permissions" on the screen above). This is where you view your current permissions and past request history.' }
      ] },
      { t: 'Request permission', steps: [
        { lb: 'Request permission (modal)', scene: 'my-permissions', act: 'mpSubmit', d: 'Clicking this step opens the permission request modal — Process A-6, which was just blocked, is pre-selected. Pick the permissions you need, enter a reason, and submitting moves it to "Pending". (In practice, this is also opened via the "Request Permission" button top-right)' },
        { lb: 'Check pending approval', scene: 'my-permissions', act: 'mpViewReqs', d: 'Switches to the "Requests" tab. The request you just submitted appears as a "Pending" row, and a pending banner also shows atop the Held Permissions tab. Approval happens in the internal approval system.' }
      ] },
      { t: 'Approval outcome', branch: true, steps: [
        { lb: 'Approve (main)', scene: 'my-permissions', act: 'mpApprove', note: 'Main', d: 'Simulates external approval — the pending request becomes "Approved", and the approved permission is automatically added to held permissions. (This button does not exist in the real screen.)' },
        { lb: 'Reject → Reapply', scene: 'my-permissions', act: 'mpReject', note: 'Branch', d: 'Simulates an external rejection — the pending request becomes "Rejected". You can reapply via "Reapply" on the detail sheet.' }
      ] }
    ],
    'Author': [
      { t: 'Author Equipment Roadmap', steps: [
        { lb: 'Author home', scene: 'home', d: 'The author home — see roadmaps you have write access to.' },
        { lb: 'Empty roadmap', scene: 'product-roadmap', act: 'rmEmpty', d: 'Clicking this step switches to the empty (pre-authoring) roadmap screen.' },
        { lb: 'Drafting (sample)', scene: 'product-roadmap', act: 'rmWriting', d: 'Clicking this step switches to a sample state with authoring in progress.' },
        { lb: 'View details', scene: 'product-roadmap', act: 'rmDetailView', d: 'Clicking this step opens a side sheet for reading item details. (In practice this is opened via "Detail" on a roadmap item card)' },
        { lb: 'Edit details', scene: 'product-roadmap', act: 'rmDetailEdit', d: 'Clicking this step opens an editing side sheet for the same item. (In practice this is entered via "Edit" on the detail sheet)' }
      ] }
    ]
  };
  var ROLES = ['Coordinator', 'Member', 'Author'];

  function role() { return (window.ELMDemo && window.ELMDemo.role) || 'Coordinator'; }
  function period() { return (window.ELMDemo && window.ELMDemo.period) || 'off'; }
  function scenario() { return SCEN[role()] || SCEN['Coordinator']; }

  // ── 현재 역할 시나리오 → 평탄화 ──
  var FLAT = [], _flatRole = null;
  function buildFlat() {
    FLAT = [];
    scenario().forEach(function (c, ci) { c.steps.forEach(function (s, si) { FLAT.push({ ci: ci, si: si, s: s }); }); });
    _flatRole = role();
  }
  function firstFlatOf(ci) { for (var i = 0; i < FLAT.length; i++) if (FLAT[i].ci === ci) return i; return 0; }
  buildFlat();

  var g = 0;
  try { var sv = parseInt(localStorage.getItem(KEY), 10); if (sv >= 0 && sv < FLAT.length) g = sv; } catch (e) {}
  var expanded = null;

  function createdCid() {
    var C = window.ELMCycles;
    if (C && C.createdCount && C.createdCount() > 0) { var a = C.all(); if (a && a[0]) return C.id(a[0]); }
    return CANON;
  }
  function sceneHash(step) {
    if (step.scene === 'cycle-detail') return '#/cycle-detail?c=' + encodeURIComponent(createdCid()) + (step.st != null ? '&stage=' + step.st : '');
    if (step.q) return '#/' + step.scene + '?' + step.q;
    return '#/' + step.scene;
  }
  function saveG() { try { localStorage.setItem(KEY, g); } catch (e) {} }

  // 스텝 이동(다음/이전/노드) — 화면 이동 + 액션 스텝이면 그 데모 액션을 실행.
  function runActionWhenReady(key) {
    if (!(window.ELMSPA && window.ELMSPA.demo && window.ELMSPA.demo.run)) return;
    var tries = 0;
    (function a() { if (window.ELMSPA.demo.run(key)) return; if (tries++ < 14) setTimeout(a, 130); })();
  }
  function applyStep(navigate) {
    var step = FLAT[g].s;
    if (navigate && step.scene && window.ELMSPA && window.ELMSPA.currentId) {
      var onScene = window.ELMSPA.currentId() === step.scene;
      // 상세 내부는 같은 화면이라도 목표 단계가 다르면 stage 파라미터로 다시 열어 그 단계로 점프한다.
      var stageJump = step.scene === 'cycle-detail' && step.st != null && lastStage != null && lastStage !== step.st;
      if (!onScene || stageJump) location.hash = sceneHash(step);
    }
    if (step.act) runActionWhenReady(step.act);
  }
  function goTo(k, navigate) {
    g = Math.max(0, Math.min(FLAT.length - 1, k)); saveG(); expanded = null;
    applyStep(navigate !== false); paintPane(); paintMap();
  }

  // ── 앱 → 가이드 동기화 ──
  var lastStage = null;
  function appId() { return (window.ELMSPA && window.ELMSPA.currentId) ? window.ELMSPA.currentId() : 'home'; }
  function stepMatches(step, id) {
    if (step.scene !== id) return false;
    if (id === 'cycle-detail') { return (step.st == null || lastStage == null) ? true : step.st === lastStage; }
    return true;
  }
  function firstMatch(id) {
    var i;
    if (id === 'cycle-detail' && lastStage != null) { for (i = 0; i < FLAT.length; i++) { if (FLAT[i].s.scene === id && FLAT[i].s.st === lastStage) return i; } }
    for (i = 0; i < FLAT.length; i++) { if (FLAT[i].s.scene === id) return i; }
    return -1;
  }
  function syncFromApp() {
    if (!FLAT[g]) g = 0;
    var id = appId();
    if (stepMatches(FLAT[g].s, id)) { paintPane(); paintMap(); return; }
    var k = firstMatch(id);
    if (k >= 0) { g = k; saveG(); expanded = null; }
    paintPane(); paintMap();
  }
  window.addEventListener('hashchange', function () { setTimeout(syncFromApp, 60); });
  window.addEventListener('elmstagechange', function (e) { lastStage = (e && e.detail) ? e.detail.idx : null; syncFromApp(); });

  // ── 리셋(처음부터) — 생성분 초기화 + 홈 이동 + 포인터 0 ──
  function resetDemo() {
    try { if (window.ELMCycles) window.ELMCycles.clearCreated(); } catch (e) {}
    g = 0; saveG(); expanded = null;
    if (window.ELMSPA && window.ELMSPA.navigate) window.ELMSPA.navigate('#/home'); else location.hash = '#/home';
    paintPane(); paintMap();
  }

  // ═══ 패널 렌더 ═══
  var _paneEl = null;
  function paint(el) {
    if (!el) el = document.getElementById('edGuidePane');
    if (!el) return;
    injectCSS();
    if (_flatRole !== role()) { buildFlat(); g = Math.min(g, FLAT.length - 1); }   // 역할 바뀌면 시나리오 재구성
    _paneEl = el;
    paintPane();
  }
  function curCI() { return FLAT[g] ? FLAT[g].ci : 0; }
  function chapDone(ci) { var last = firstFlatOf(ci) + scenario()[ci].steps.length - 1; return g > last; }
  function chapOpen(ci) { return expanded ? expanded[ci] : ci === curCI(); }

  function actBadge(key) { return key ? '<span class="edg__sact"><svg class="i12" aria-hidden="true"><use href="#i-add"/></svg>Run</span>' : ''; }

  function paintPane() {
    var el = _paneEl; if (!el) return;
    var scen = scenario();
    var check = '<svg><use href="#i-check-mark"/></svg>';
    var html = '';

    // 역할 세그먼트
    html += '<div class="edg__seg" role="tablist" aria-label="Role">';
    ROLES.forEach(function (r) { html += '<button type="button" class="edg__segbtn' + (r === role() ? ' is-on' : '') + '" data-role="' + r + '">' + r + '</button>'; });
    html += '</div>';

    // 챕터 아코디언
    html += '<div class="edg__chaps">';
    scen.forEach(function (c, ci) {
      var done = chapDone(ci), active = ci === curCI(), open = chapOpen(ci);
      html += '<div class="edg__chap' + (done ? ' is-done' : '') + (active ? ' is-active' : '') + (open ? ' is-open' : '') + (c.branch ? ' is-branch' : '') + '">';
      html += '<button type="button" class="edg__chd" data-chap="' + ci + '">' +
        '<span class="edg__cn">' + (done ? check : (ci + 1)) + '</span>' +
        '<span class="edg__ct">' + c.t + (c.branch ? '<span class="edg__cbr">Branch</span>' : '') + '</span>' +
        '<svg class="edg__cv i12"><use href="#i-chevron-down"/></svg></button>';
      html += '<div class="edg__steps">';
      c.steps.forEach(function (st, si) {
        var fi = firstFlatOf(ci) + si;
        html += '<button type="button" class="edg__stp' + (fi < g ? ' is-done' : '') + (fi === g ? ' is-current' : '') + (st.act ? ' is-act' : '') + '" data-step="' + fi + '">' +
          '<span class="edg__sd"></span><span class="edg__sl">' + st.lb + (st.note ? '<span class="edg__snote">' + st.note + '</span>' : '') + actBadge(st.act) + '</span></button>';
        // 홈 대시보드 상태 — '간사 홈' 스텝 바로 아래에 붙는다(프로세스 분기가 아니라 홈 화면의 두 모습).
        if (role() === 'Coordinator' && st.scene === 'home') {
          html += '<div class="edg__hsrow"><span class="edg__hslb">Home dashboard</span>' +
            [['off', 'Empty state'], ['active', 'Operations view']].map(function (o) { return '<button type="button" class="edg__hsbtn' + (o[0] === period() ? ' is-on' : '') + '" data-period="' + o[0] + '">' + o[1] + '</button>'; }).join('') +
            '</div>';
        }
      });
      html += '</div></div>';
    });
    html += '</div>';

    // 현재 스텝 안내 + 인라인 액션 + 내비
    var s = FLAT[g] ? FLAT[g].s : { d: '' };
    html += '<div class="edg__now">' +
      '<p class="edg__d">' + s.d + '</p>' +
      '<div class="edg__foot">' +
        '<button type="button" class="btn bg btn-sm edg__mapbtn" data-guide="map"><svg class="i16"><use href="#i-board"/></svg>Flow Map</button>' +
        '<button type="button" class="btn bg btn-sm edg__resetbtn" data-guide="reset"><svg class="i16"><use href="#i-refresh"/></svg>Start Over</button>' +
      '</div></div>';
    el.innerHTML = html;
  }

  // ═══ 큰 맵 오버레이 ═══
  var _mapEl = null;
  function ensureMap() {
    if (_mapEl) return _mapEl;
    var ov = document.createElement('div');
    ov.className = 'edg-mapov'; ov.id = 'edgMapov';
    ov.innerHTML = '<div class="edg-mapov__box">' +
      '<div class="edg-mapov__hd"><h2 id="edgMapTitle">Demo Flow Map</h2>' +
      '<button type="button" class="btn bg" data-guide="mapclose"><svg class="i16"><use href="#i-close"/></svg>Close</button></div>' +
      '<div class="edg-mapov__flow" id="edgMapFlow"></div>' +
      '<p class="edg-mapov__hint">Click a node to jump to that stage. Screen-level moves happen instantly; steps within a detail screen proceed in order.</p>' +
      '</div>';
    ov.addEventListener('click', function (e) { if (e.target === ov) closeMap(); });
    document.body.appendChild(ov);
    _mapEl = ov;
    return ov;
  }
  function paintMap() {
    var flow = document.getElementById('edgMapFlow'); if (!flow) return;
    var title = document.getElementById('edgMapTitle'); if (title) title.textContent = 'Demo Flow Map — ' + role();
    // 비-간사: 스텝을 한 줄 흐름으로
    if (role() !== 'Coordinator') {
      var parts = FLAT.map(function (f, i) { return mnode({ lb: f.s.lb, flat: i }); });
      flow.innerHTML = '<div class="edg-map"><div class="edg-map__lane"><div class="edg-map__row">' + parts.join(RARROW) + '</div></div></div>';
      return;
    }
    // 간사: 개설 → 생애주기 스파인 + 리뷰 분기(2개는 작성으로 복귀)
    var f0 = firstFlatOf(0), f1 = firstFlatOf(1), f2 = firstFlatOf(2), f3 = firstFlatOf(3), f4 = firstFlatOf(4), f5 = firstFlatOf(5);
    var setup = [{ lb: 'Home', flat: f0 }, { lb: 'Open New Cycle', flat: f0 + 1 }, { lb: 'Create Cycle', flat: f0 + 3 }];
    var life = [{ lb: 'Created', flat: f1, st: 0 }, { lb: 'Authoring', flat: f2, st: 1 }, { lb: 'Closing', flat: f3, st: 2 }, { lb: 'Review', flat: f3 + 1, st: 3 }, { lb: 'Approval', flat: f5, st: 4 }, { lb: 'Deployed', flat: f5 + 1, st: 5 }];
    var h = '<div class="edg-map">';
    h += '<div class="edg-map__lane"><div class="edg-map__lb">Open Cycle</div><div class="edg-map__row">' + setup.map(function (n) { return mnode(n); }).join(RARROW) + '</div></div>';
    h += '<div class="edg-map__down"><svg><use href="#i-arrow-down"/></svg></div>';
    h += '<div class="edg-map__lane"><div class="edg-map__lb">Cycle Lifecycle<span class="edg-map__note">Can return to Authoring depending on review outcome</span></div>' +
      '<div class="edg-life"><div class="edg-map__row" id="edgLifeRow">' + life.map(function (n) { return mnode(n, true); }).join(RARROW) + '</div>' +
      '<div class="edg-loop" id="edgLoop"></div></div></div>';
    h += '</div>';
    flow.innerHTML = h;
    requestAnimationFrame(function () { drawLoopback(f2, f3 + 1); });   // 리뷰(f3+1) → 작성(f2) 되돌아가는 선
  }
  function nodeState(flat, st) {
    var cur = (g === flat) || (st != null && appId() === 'cycle-detail' && lastStage === st);
    if (cur) return 'is-current';
    if (g > flat) return 'is-done';
    return '';
  }
  function mnode(node, useSt) {
    var check = '<svg><use href="#i-check-mark"/></svg>';
    var s = nodeState(node.flat, useSt ? node.st : null);
    return '<button type="button" class="edg-mn ' + s + '" data-step="' + node.flat + '">' +
      '<span class="edg-mn__dot">' + (s === 'is-done' ? check : '') + '</span>' +
      '<span class="edg-mn__lb">' + node.lb + '</span></button>';
  }
  var RARROW = '<span class="edg-map__arr"><svg><use href="#i-arrow-right"/></svg></span>';
  // 생애주기 스파인 아래에 리뷰 → 작성 되돌아가는 선을 그린다(노드 위치 실측 후 SVG).
  function drawLoopback(destFlat, fromFlat) {
    if (!_mapEl || !_mapEl.classList.contains('is-open')) return;
    var row = document.getElementById('edgLifeRow'), loop = document.getElementById('edgLoop');
    if (!row || !loop) return;
    var from = row.querySelector('[data-step="' + fromFlat + '"]'), dest = row.querySelector('[data-step="' + destFlat + '"]');
    if (!from || !dest) return;
    var rr = row.getBoundingClientRect(), fr = from.getBoundingClientRect(), dr = dest.getBoundingClientRect();
    var x1 = Math.round(fr.left + fr.width / 2 - rr.left);   // 리뷰 중심
    var x2 = Math.round(dr.left + dr.width / 2 - rr.left);   // 작성 중심
    var W = Math.round(rr.width), H = 50, midY = 30, col = 'var(--fill-brand-strong-default)';
    loop.innerHTML =
      '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" style="overflow:visible">' +
        '<path d="M ' + x1 + ' 0 V ' + midY + ' H ' + x2 + ' V 9" fill="none" stroke="' + col + '" stroke-width="1.5" stroke-dasharray="4 3"/>' +
        '<path d="M ' + (x2 - 4) + ' 16 L ' + x2 + ' 8 L ' + (x2 + 4) + ' 16" fill="none" stroke="' + col + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>' +
      '<span class="edg-loop__lb" style="left:' + Math.min(x1, x2) + 'px;width:' + Math.abs(x2 - x1) + 'px;">Conditional approval · Rework then re-review → back to Authoring</span>';
  }
  function openMap() { ensureMap().classList.add('is-open'); paintMap(); }
  function closeMap() { if (_mapEl) _mapEl.classList.remove('is-open'); }

  // ── 이벤트 위임 ──
  document.addEventListener('click', function (e) {
    var t = e.target;
    var rb = t.closest && t.closest('.edg__segbtn[data-role]');
    if (rb) { if (window.ELMSPA && window.ELMSPA.setRole) window.ELMSPA.setRole(rb.getAttribute('data-role')); return; }
    var pb = t.closest && t.closest('[data-period]');
    if (pb) { if (window.ELMSPA && window.ELMSPA.setPeriod) window.ELMSPA.setPeriod(pb.getAttribute('data-period')); return; }
    var chd = t.closest && t.closest('.edg__chd[data-chap]');
    if (chd) { var ci = +chd.getAttribute('data-chap'); if (!expanded) { expanded = scenario().map(function (_, i) { return i === curCI(); }); } expanded[ci] = !expanded[ci]; paintPane(); return; }
    var stp = t.closest && t.closest('[data-step]');
    if (stp) { var isMap = !!(t.closest('.edg-mn')); goTo(+stp.getAttribute('data-step')); if (isMap) closeMap(); return; }
    var gb = t.closest && t.closest('[data-guide]');
    if (gb) {
      var a = gb.getAttribute('data-guide');
      if (a === 'next') { if (g < FLAT.length - 1) goTo(g + 1); }
      else if (a === 'prev') { if (g > 0) goTo(g - 1); }
      else if (a === 'map') openMap();
      else if (a === 'mapclose') closeMap();
      else if (a === 'reset') resetDemo();
      return;
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && _mapEl && _mapEl.classList.contains('is-open')) closeMap(); });

  // ── CSS ──
  function injectCSS() {
    if (document.getElementById('edgCSS')) return;
    var s = document.createElement('style'); s.id = 'edgCSS';
    s.textContent = [
      '.edock__panel{width:320px;}',
      /* 역할·기간 세그먼트 */
      '.edg__seg{display:flex;gap:var(--space-2);margin-bottom:var(--space-3);}',
      '.edg__seg--sub{margin-top:calc(var(--space-2) * -1);}',
      '.edg__segbtn{flex:1;height:30px;border:1px solid var(--border-interactive-default);background:var(--surface-gray-base);border-radius:var(--radius-3);font:500 12px var(--font);color:var(--text-gray-subtle);cursor:pointer;}',
      '.edg__seg--sub .edg__segbtn{height:26px;font-size:11px;}',
      '.edg__segbtn.is-on{background:var(--fill-active-default);border-color:transparent;color:var(--text-brand);}',
      '.edg__homestate{display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-3);}',
      '.edg__hslb{font-size:11px;font-weight:500;color:var(--text-gray-subtlest);white-space:nowrap;}',
      '.edg__hsrow{display:flex;align-items:center;gap:var(--space-2);margin:2px 0 var(--space-2) 30px;}',
      '.edg__hsbtn{height:24px;padding:0 var(--space-3);border:1px solid var(--border-interactive-default);background:var(--surface-gray-base);border-radius:var(--radius-full);font:500 11px var(--font);color:var(--text-gray-subtle);cursor:pointer;}',
      '.edg__hsbtn.is-on{background:var(--fill-active-default);border-color:transparent;color:var(--text-brand);}',
      /* 챕터 아코디언 */
      '.edg__chaps{display:flex;flex-direction:column;border-top:1px solid var(--border-gray);}',
      '.edg__chap{border-top:1px solid var(--border-gray);}',
      '.edg__chap:first-child{border-top:0;}',
      '.edg__chd{display:flex;align-items:center;gap:var(--space-3);width:100%;padding:var(--space-3) 0;border:0;background:transparent;cursor:pointer;font-family:var(--font);text-align:left;}',
      '.edg__cn{width:20px;height:20px;flex-shrink:0;border-radius:var(--radius-full);border:1.5px solid var(--border-interactive-default);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;color:var(--text-gray-subtle);}',
      '.edg__cn svg{width:11px;height:11px;}',
      '.edg__chap.is-done .edg__cn{background:var(--fill-brand-strong-default);border-color:var(--fill-brand-strong-default);color:#fff;}',
      '.edg__chap.is-active .edg__cn{border-color:var(--fill-brand-strong-default);color:var(--text-brand);box-shadow:0 0 0 3px var(--fill-active-default);}',
      '.edg__ct{flex:1;font-size:12.5px;font-weight:500;color:var(--text-gray-base);display:flex;align-items:center;gap:var(--space-2);}',
      '.edg__chap.is-active .edg__ct{color:var(--text-brand);}',
      '.edg__cbr{font-size:9px;font-weight:600;color:var(--text-brand);background:var(--fill-active-default);border-radius:var(--radius-full);padding:1px 6px;}',
      '.edg__cv{color:var(--text-gray-subtle);transition:transform var(--duration-fast) var(--ease-out);flex-shrink:0;}',
      '.edg__chap.is-open .edg__cv{transform:rotate(180deg);}',
      '.edg__steps{display:none;padding:0 0 var(--space-2) 30px;}',
      '.edg__chap.is-open .edg__steps{display:block;}',
      '.edg__stp{display:flex;align-items:center;gap:var(--space-3);width:100%;padding:var(--space-2);border:0;background:transparent;cursor:pointer;font-family:var(--font);text-align:left;border-radius:var(--radius-2);}',
      '.edg__stp:hover{background:var(--fill-gray-base-hovered);}',
      '.edg__sd{width:6px;height:6px;border-radius:var(--radius-full);background:var(--fill-gray-stronger-default);flex-shrink:0;}',
      '.edg__stp.is-done .edg__sd{background:var(--fill-brand-strong-default);}',
      '.edg__stp.is-current .edg__sd{background:var(--fill-brand-strong-default);box-shadow:0 0 0 3px var(--fill-active-default);}',
      '.edg__sl{font-size:12px;color:var(--text-gray-base);display:flex;align-items:center;gap:var(--space-2);}',
      '.edg__stp.is-current .edg__sl{color:var(--text-brand);font-weight:600;}',
      '.edg__snote{font-size:9px;font-weight:600;color:var(--text-gray-subtlest);border:1px solid var(--border-gray);border-radius:var(--radius-full);padding:0 5px;}',
      '.edg__sact{display:inline-flex;align-items:center;gap:2px;font-size:9px;font-weight:600;color:var(--text-brand);background:var(--fill-active-default);border-radius:var(--radius-full);padding:1px 6px;}',
      '.edg__sact svg{width:10px;height:10px;}',
      /* 현재 스텝 안내 */
      '.edg__now{border-top:1px solid var(--border-gray);margin-top:var(--space-2);padding-top:var(--space-3);}',
      '.edg__d{font-size:12px;line-height:1.55;color:var(--text-gray-subtle);margin:0 0 var(--space-3);}',
      '.edg__actwrap{margin:0 0 var(--space-3);}',
      '.edg__actbtn{width:100%;justify-content:center;}',
      '.edg__acthint{display:block;margin-top:var(--space-2);font-size:11px;color:var(--text-gray-subtlest);text-align:center;}',
      '.edg__foot{display:flex;align-items:center;gap:var(--space-2);}',
      '.edg__foot .btn{flex:1;justify-content:center;}',
      '.edg__mapbtn,.edg__resetbtn{color:var(--text-gray-subtle);}',
      /* 큰 맵 오버레이 */
      '.edg-mapov{position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;background:var(--overlay-default,rgba(17,24,39,.48));}',
      '.edg-mapov.is-open{display:flex;}',
      '.edg-mapov__box{width:min(820px,92vw);max-height:86vh;overflow:auto;background:var(--surface-gray-base);border-radius:var(--radius-4);box-shadow:var(--shadow-30);padding:var(--space-7);}',
      '.edg-mapov__hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-6);}',
      '.edg-mapov__hd h2{font-size:18px;font-weight:700;margin:0;letter-spacing:-.01em;color:var(--text-gray-base);}',
      '.edg-mapov__flow{display:flex;flex-direction:column;gap:var(--space-6);}',
      '.edg-mapov__hint{margin:var(--space-6) 0 0;font-size:12px;color:var(--text-gray-subtlest);line-height:1.5;}',
      '.edg-map{display:flex;flex-direction:column;gap:var(--space-4);}',
      '.edg-map__lb{font-size:12px;font-weight:600;color:var(--text-gray-subtle);margin-bottom:var(--space-3);}',
      '.edg-map__row{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-2);}',
      '.edg-map__down{display:flex;padding-left:14px;color:var(--text-gray-subtlest);}',
      '.edg-map__down svg{width:16px;height:16px;}',
      '.edg-map__arr{display:inline-flex;color:var(--text-gray-subtlest);}',
      '.edg-map__arr svg{width:13px;height:13px;}',
      '.edg-mn{display:inline-flex;align-items:center;gap:var(--space-2);padding:var(--space-2) var(--space-4);border:1px solid var(--border-interactive-default);border-radius:var(--radius-full);background:var(--surface-gray-base);cursor:pointer;font-family:var(--font);}',
      '.edg-mn:hover{border-color:var(--fill-brand-strong-default);}',
      '.edg-mn.is-done{background:var(--surface-gray-strong);}',
      '.edg-mn.is-current{border-color:var(--fill-brand-strong-default);box-shadow:0 0 0 3px var(--fill-active-default);}',
      '.edg-mn__dot{width:14px;height:14px;flex-shrink:0;border-radius:var(--radius-full);border:1.5px solid var(--border-interactive-default);display:flex;align-items:center;justify-content:center;color:#fff;}',
      '.edg-mn.is-done .edg-mn__dot{background:var(--fill-brand-strong-default);border-color:var(--fill-brand-strong-default);}',
      '.edg-mn.is-current .edg-mn__dot{border-color:var(--fill-brand-strong-default);}',
      '.edg-mn__dot svg{width:9px;height:9px;}',
      '.edg-mn__lb{font-size:13px;font-weight:500;color:var(--text-gray-base);white-space:nowrap;}',
      '.edg-mn.is-current .edg-mn__lb{color:var(--text-brand);}',
      '.edg-map__note{display:block;font-weight:400;color:var(--text-gray-subtlest);font-size:11px;margin-top:2px;}',
      '.edg-life{position:relative;}',
      '.edg-loop{position:relative;height:50px;margin-top:2px;}',
      '.edg-loop svg{display:block;}',
      '.edg-loop__lb{position:absolute;top:32px;text-align:center;font-size:11px;font-weight:500;color:var(--text-brand);}'
    ].join('');
    document.head.appendChild(s);
  }

  window.ELMGuide = { paint: paint, goTo: goTo, openMap: openMap };
})();
