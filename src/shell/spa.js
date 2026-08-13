/* ───────────────────────────────────────────────────────────────
   ELM SPA 셸 — 단일 페이지 라우터 (routes.js + bundle-nav.js + demo.js 대체)
   ★ 개선 목적:
     · 멀티페이지(매 이동마다 React·DS 번들 재부팅) → 단일 페이지에서 본문만 교체.
       → 깜빡임 없는 즉시 전환.
     · 역할(role) 동기화 3종 장치(쿼리·세션·shim) → 메모리 state 한 곳 + 해시 라우트.
       → 역할 스위처 한 번 클릭으로 같은 화면을 그 역할로 즉시 재구성(검토 동선의 핵심).

   화면 모듈 계약(각 *-app.js 꼬리):
     ELMSPA.register('<id>', function(appEl){ var root=ReactDOM.createRoot(appEl);
        ReactDOM.flushSync(()=>root.render(h(App))); return root; });
     → 라우터가 진입 시 mount, 이탈 시 root.unmount().

   기존 화면 코드 호환:
     · window.ELMRoutes.href('x.html?q')  → 내부 .html을 '#/<id>?q' 해시로 변환
        → 기존 `location.href = href(...)` 가 곧 새로고침 없는 해시 이동이 됨(코드 무수정).
     · window.ELMRoutes.currentRole / landing / roadmapLanding / linkify 동일 시그니처.
     · window.ELMDemo(state) + 'elmdemochange' 이벤트 동일.
   ─────────────────────────────────────────────────────────────── */
(function () {
  //  · 간사        = 관리(차수·권한) + 조회
  //  · 일반        = 조회 전용(내 로드맵)
  //  · 작성자      = 일반(쓰기)·담당·리더 통합 — 작성/편집 권한(로드맵 편집 모드·작성 에디터).
  //    (세 역할의 화면이 사실상 동일해 데모에선 한 버튼으로 통합. 로직은 기존 'Member (Write)'와 동일.)
  var ROLES = ['Coordinator', 'Member', 'Author'];
  var DEFAULT = 'Coordinator';

  // 경로 ↔ 라우트 id (단일 출처)
  var PATH2ID = {
    'ELM home.html': 'home',
    'operator-cycles.html': 'cycles',
    'operator-cycle-detail.html': 'cycle-detail',
    'permissions.html': 'permissions'
  };
  var DEFAULT_ID = 'home';

  var registry = {};          // id → mountFn
  var curRoot = null, curId = null;

  function get(k, d) { try { return sessionStorage.getItem(k) || d; } catch (e) { return d; } }
  function setS(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  var state = {
    role: (function () { var r = get('elmDemoRole', DEFAULT); return ROLES.indexOf(r) >= 0 ? r : DEFAULT; })(),
    period: get('elmDemoPeriod', 'off'),
    staff: get('elmDemoStaff', 'multi')
  };
  window.ELMDemo = state;

  // ── 데모 액션 카탈로그(단일 출처) ──────────────────────────────
  //  역할별로 고정 노출되는 버튼 목록. 각 액션은 지정 화면(page)에서만 활성(enabled)이고,
  //  다른 화면에서는 회색 비활성으로 항상 보인다 → "어디서 되고 어디서 안 되는지"가 예측 가능.
  //  화면(각 *-app.js)은 자기 핸들러만 ELMSPA.demo.provide(key, {run, enabled?, selected?})로 등록하고,
  //  라우팅(route) 때 중앙에서 초기화된다 → 페이지 이탈 시 액션 누수/제각각 노출 없음.
  //   · key       : 고유 식별자(화면 핸들러와 매칭)
  //   · roles     : 이 버튼을 보게 되는 역할
  //   · page      : 이 버튼이 활성화되는 라우트 id
  //   · pageLabel : 도크에서 어느 화면 소속인지 표기(비활성 사유 안내)
  var DEMO_ACTIONS = [
    { key: 'seedCycle',  label: 'Fill new cycle data', roles: ['Coordinator'], page: 'create', pageLabel: 'Open New Cycle' },
    { key: 'resetCycle', label: 'Reset created cycles', roles: ['Coordinator'], page: 'cycles', pageLabel: 'Cycle Management' },
    { key: 'cdFillDates', label: 'Fill planned dates', roles: ['Coordinator'], page: 'cycle-detail', pageLabel: 'Cycle Detail' },
    { key: 'cdWriting',  label: 'Drafting (65%)',       roles: ['Coordinator'], page: 'cycle-detail', pageLabel: 'Cycle Detail' },
    { key: 'cdDone',     label: 'All completed',        roles: ['Coordinator'], page: 'cycle-detail', pageLabel: 'Cycle Detail' },
    { key: 'cdReset',    label: 'Reset detail',          roles: ['Coordinator'], page: 'cycle-detail', pageLabel: 'Cycle Detail' },
    { key: 'rmEmpty',    label: 'Empty screen',              roles: ['Author'], page: 'product-roadmap', pageLabel: 'Equipment Roadmap' },
    { key: 'rmWriting',  label: 'Drafting (sample)',       roles: ['Author'], page: 'product-roadmap', pageLabel: 'Equipment Roadmap' },
    // My Permissions — request→approve demo (simulates external approval). Demo-only action, not in the real screen.
    { key: 'mpSubmit',   label: 'Open request modal',        roles: ['Member'], page: 'my-permissions', pageLabel: 'My Permissions' },
    { key: 'mpApprove',  label: 'Approve (simulated)', roles: ['Member'], page: 'my-permissions', pageLabel: 'My Permissions' },
    { key: 'mpReject',   label: 'Reject (simulated)', roles: ['Member'], page: 'my-permissions', pageLabel: 'My Permissions' },
    { key: 'mpReset',    label: 'Reset permission demo',      roles: ['Member'], page: 'my-permissions', pageLabel: 'My Permissions' }
  ];
  var providers = {};   // key → {run, enabled?, selected?} — 현재 마운트된 화면이 등록. route()마다 초기화.

  // ── 해시 파싱: '#/<id>?<query>' ──
  function parseHash() {
    var h = location.hash || '';
    h = h.replace(/^#\/?/, '');                 // '#/cycles?c=x' → 'cycles?c=x'
    if (!h) return { id: DEFAULT_ID, qs: '' };
    var qi = h.indexOf('?');
    var id = qi >= 0 ? h.slice(0, qi) : h;
    var qs = qi >= 0 ? h.slice(qi + 1) : '';
    try { id = decodeURIComponent(id); } catch (e) {}
    if (!registry[id] && id !== DEFAULT_ID) { /* 미등록이면 그대로 두고 fallback 렌더 */ }
    return { id: id || DEFAULT_ID, qs: qs };
  }
  function pid(path) {
    var s = String(path).split('#')[0].split('?')[0];
    s = s.substring(s.lastIndexOf('/') + 1);
    return PATH2ID[s] || s.replace(/\.html$/i, '');
  }

  // ── ELMRoutes 호환 API (href는 해시 라우트를 돌려줌) ──
  function valid(r) { return ROLES.indexOf(r) >= 0 ? r : null; }
  function currentRole() { return state.role; }

  function href(path, role) {
    if (!path || /^(#|https?:|mailto:|tel:|javascript:)/.test(path)) return path;
    if (path.indexOf('.html') < 0) return path;
    // 쿼리에서 role은 떼고(역할은 state가 단일 출처), 나머지 쿼리는 보존
    var q = '';
    var qi = path.indexOf('?');
    if (qi >= 0) {
      var sp = path.slice(qi + 1).split('#')[0];
      try {
        var u = new URLSearchParams(sp); u.delete('role');
        q = u.toString();
      } catch (e) { q = sp; }
    }
    var id = pid(path);
    return '#/' + id + (q ? '?' + q : '');
  }
  function landing(role) { return '#/home'; }
  function roadmapLanding(role) {
    role = valid(role) || currentRole();
    if (role === 'Coordinator') return '#/cycles';
    if (role === 'Member') return '#/product-roadmap?p=' + encodeURIComponent('Product A') + '&proc=' + encodeURIComponent('Process A-3');
    if (role === 'Author') return '#/product-roadmap?write=1';
    return '#/product-roadmap';
  }
  function linkify(root) {
    root = root || document;
    root.querySelectorAll('a[href]').forEach(function (a) {
      var hh = a.getAttribute('href');
      if (!hh || hh.indexOf('.html') < 0) return;
      if (/^(https?:|mailto:|tel:|javascript:)/.test(hh)) return;
      a.setAttribute('href', href(hh));
    });
  }

  window.ELMRoutes = {
    ROLES: ROLES, DEFAULT: DEFAULT, HOME: 'ELM home.html',
    currentRole: currentRole, href: href, landing: landing,
    roadmapLanding: roadmapLanding, linkify: linkify
  };
  window.roadmapLanding = roadmapLanding;

  // ── ELMSPA: 화면 등록 + 파라미터 ──
  var _qs = '';
  window.ELMSPA = {
    register: function (id, mountFn) {
      registry[id] = mountFn;
      // 스크립트가 비동기로 로드되는 환경(예: standalone 번들의 blob 스크립트)에서는
      // 등록이 첫 라우팅보다 늦을 수 있다 → 그 화면이 대기 중이면 다시 라우팅한다.
      if (curId === id && !curRoot) route();
    },
    query: function () { try { return new URLSearchParams(_qs); } catch (e) { return new URLSearchParams(''); } },
    navigate: function (path) { var hsh = href(path); location.hash = hsh.charAt(0) === '#' ? hsh.slice(1) : hsh; },
    currentId: function () { return curId; },
    // 데모 액션 핸들러 등록(화면이 마운트 중일 때만). 카탈로그(DEMO_ACTIONS)가 노출을 소유한다.
    demo: {
      provide: function (key, impl) { providers[key] = impl; schedulePaint(); },
      clear: function () { providers = {}; },
      // 키로 데모 액션 실행(등록됨 + enabled일 때만). 가이드가 채우기 액션을 대신 실행하는 통로.
      run: function (key) { var p = providers[key]; if (p && p.run && (!p.enabled || p.enabled())) { p.run(); schedulePaint(); return true; } return false; },
      // 데모 액션이 지금 실행 가능한지(등록됨 + enabled). 가이드 버튼 활성/비활성 판정용.
      can: function (key) { var p = providers[key]; return !!(p && p.run && (!p.enabled || p.enabled())); },
      // 선택 상태(토글형 액션) 조회.
      isSel: function (key) { var p = providers[key]; return !!(p && p.selected && p.selected()); }
    }
  };

  // ── 라우팅 ──
  function route() {
    var p = parseHash();
    _qs = p.qs;
    var id = registry[p.id] ? p.id : DEFAULT_ID;
    var appEl = document.getElementById('app');
    if (!appEl) return;

    // 이전 화면 정리
    if (curRoot) { try { curRoot.unmount(); } catch (e) {} curRoot = null; }
    providers = {};   // 이전 화면의 데모 핸들러 폐기 → 새 화면이 자기 것만 등록
    appEl.innerHTML = '';

    if (!registry[id]) { appEl.innerHTML = '<div style="padding:48px;color:var(--text-gray-subtle);font:14px var(--font)">화면 준비 중: ' + id + '</div>'; curId = id; return; }

    curId = id;
    document.body.setAttribute('data-page', id === 'home' ? 'home' : id);
    document.body.classList.toggle('mock-tonal', id === 'home');  // 홈 전용 인라인 스타일 스코프
    document.body.classList.remove('snav-off');                    // 화면 전환 시 사이드 접힘 초기화
    var scroller = document.scrollingElement; if (scroller) scroller.scrollTop = 0;
    curRoot = registry[id](appEl);   // 모듈이 root 반환
    schedulePaint();
  }

  window.addEventListener('hashchange', route);

  // ── elmdemochange: 역할/기간 변경 통지 ──
  function fire() {
    window.dispatchEvent(new CustomEvent('elmdemochange', { detail: { role: state.role, period: state.period, staff: state.staff } }));
    schedulePaint();
  }
  // 화면이 역할별로 사이드바(#demoSlot)를 재생성하므로 여러 프레임에 걸쳐 다시 그린다.
  function schedulePaint() {
    requestAnimationFrame(paintDemo);
    setTimeout(paintDemo, 80);
    setTimeout(paintDemo, 200);
  }
  // 간사(관리자) 전용 화면 — 다른 역할이 되면 접근 불가 → 홈으로 복귀.
  var CLERK_ONLY = ['cycles', 'permissions', 'cycle-detail', 'create'];
  function setRole(r) {
    if (!valid(r) || r === state.role) return;
    state.role = r; setS('elmDemoRole', r);
    fire();
    // 역할 전환 → 현재 화면을 새 역할에 맞게 다시 구성한다.
    //  · 현재 화면이 새 역할에 허용되지 않으면(간사 전용) 홈으로 복귀(= 홈부터 다시 시작).
    //  · 그 외에는 현재 화면을 그대로 재마운트해 역할별 내용/사이드바로 갱신.
    if (r !== 'Coordinator' && CLERK_ONLY.indexOf(curId) >= 0) {
      window.ELMSPA.navigate('#/home');
    } else {
      route();
    }
  }
  // 기간 토글 = 시나리오 스위치. 데이터 렌즈(ELMCycles.applyPeriod)가 바뀌므로 현재 화면을
  //  다시 마운트해 리스트·상세도 즉시 반영한다(홈은 elmdemochange로도 갱신).
  function setPeriod(v) { if (v === state.period) return; state.period = v; setS('elmDemoPeriod', v); fire(); route(); }
  window.ELMSPA.setRole = setRole;
  window.ELMSPA.setPeriod = setPeriod;

  // ── 데모 컨트롤(역할 스위처 + 기간 + 화면 데모 액션) ──
  //  전역 플로팅 도크(우측 하단). 사이드바에서 분리 → 모든 화면(홈 포함)에서 동일하게 노출.
  //  · 도크 chrome CSS는 app-shell.css(전역)에 있고, 여기선 칩/그룹만 최소 주입.
  var dockOpen = (get('elmDemoDockOpen', '0') === '1');

  function injectCSS() {
    if (document.getElementById('spaDemoCSS')) return;
    var s = document.createElement('style'); s.id = 'spaDemoCSS';
    s.textContent =
      '.spd__grp{display:flex;flex-direction:column;gap:var(--space-3);}' +
      '.spd__lb{font-size:11px;font-weight:600;color:var(--text-gray-subtle);}' +
      '.spd__chips{display:flex;flex-wrap:wrap;gap:var(--space-2);}' +
      '.spd__pgrp{display:flex;flex-direction:column;gap:var(--space-2);}' +
      '.spd__pgrp + .spd__pgrp{margin-top:var(--space-2);}' +
      '.spd__plb{font-size:10px;font-weight:500;color:var(--text-gray-subtlest);}' +
      '.edock .spd__chips .chip[disabled]{opacity:.4;cursor:not-allowed;pointer-events:none;}' +
      '.edtab{display:flex;gap:var(--space-2);}' +
      '.edtabbtn{flex:1;height:30px;border:1px solid var(--border-interactive-default);background:var(--surface-gray-base);border-radius:var(--radius-3);font:500 12px var(--font);color:var(--text-gray-subtle);cursor:pointer;}' +
      '.edtabbtn.is-on{background:var(--fill-active-default);border-color:transparent;color:var(--text-brand);}' +
      '.edpane{display:none;}' +
      '.edpane.is-on{display:block;}';
    document.head.appendChild(s);
  }

  function ensureDock() {
    var dock = document.getElementById('elmDemoDock');
    if (dock) return dock;
    dock = document.createElement('div');
    dock.id = 'elmDemoDock';
    dock.className = 'edock' + (dockOpen ? ' is-open' : '');
    dock.innerHTML =
      '<div class="edock__panel" role="group" aria-label="데모 컨트롤"></div>' +
      '<button type="button" class="edock__fab" aria-label="데모 컨트롤" aria-expanded="' + (dockOpen ? 'true' : 'false') + '">' +
        '<svg class="i16" aria-hidden="true"><use href="#i-setting"/></svg><span>데모</span></button>';
    document.body.appendChild(dock);
    dock.querySelector('.edock__fab').addEventListener('click', function () {
      dockOpen = !dockOpen; setS('elmDemoDockOpen', dockOpen ? '1' : '0');
      dock.classList.toggle('is-open', dockOpen);
      dock.querySelector('.edock__fab').setAttribute('aria-expanded', dockOpen ? 'true' : 'false');
    });
    return dock;
  }

  function paintDemo() {
    injectCSS();
    var panel = ensureDock().querySelector('.edock__panel');
    if (!panel) return;
    // 도크 = 가이드 단독(역할·기간·데모 액션·플로우 맵을 ELMGuide가 모두 렌더). 별도 컨트롤 탭 없음.
    var hd = '<div class="edock__hd"><span class="edock__ttl"><svg class="i12" aria-hidden="true"><use href="#i-roadmap"/></svg>데모 가이드</span>' +
      '<span class="edock__note">실제 화면엔 없음</span></div>';
    panel.innerHTML = hd + '<div class="edpane is-on" id="edGuidePane"></div>';
    if (window.ELMGuide && window.ELMGuide.paint) window.ELMGuide.paint(document.getElementById('edGuidePane'));
  }

  // 도크 위임 클릭(패널은 화면마다 새로 그려지므로 document 위임)
  document.addEventListener('click', function (e) {
    var tabBtn = e.target.closest && e.target.closest('.edtabbtn[data-tab]');
    if (tabBtn) { setS('elmDemoTab', tabBtn.getAttribute('data-tab')); paintDemo(); return; }
    var roleBtn = e.target.closest && e.target.closest('.chip[data-role]');
    if (roleBtn) { setRole(roleBtn.getAttribute('data-role')); return; }
    var perBtn = e.target.closest && e.target.closest('.chip[data-period]');
    if (perBtn) { setPeriod(perBtn.getAttribute('data-period')); return; }
    var actBtn = e.target.closest && e.target.closest('.chip[data-actkey]');
    if (actBtn) {
      if (actBtn.disabled) return;
      var prov = providers[actBtn.getAttribute('data-actkey')];
      if (prov && prov.run) prov.run();
      schedulePaint();   // 화면이 상태를 갱신하므로 여러 프레임에 걸쳐 재페인트
      return;
    }
    // 막다른 '#' 링크 차단
    var dead = e.target.closest && e.target.closest('a[href="#"]');
    if (dead) e.preventDefault();
  });

  // 첫 진입 — Vite ES modules evaluate before all page registers finish if we
  // auto-boot here, so main.jsx calls ELMSPA.boot() after bootstrap imports.
  function boot() {
    if (!location.hash) location.replace(location.pathname + location.search + '#/' + DEFAULT_ID);
    route();
  }
  window.ELMSPA.boot = boot;
})();
