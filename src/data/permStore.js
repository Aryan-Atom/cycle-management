/* 권한 스토어 (ELMPermStore) — '내 권한' 화면의 단일 데이터 출처.
   ★ 목적:
     · 신청/보유 데이터가 화면 지역 state에 있어 이탈·새로고침에 소실되던 문제 해결.
     · 승인(외부 결재 모사) 시 신청 → 보유 권한으로 자동 파생되게 하는 단일 로직.
   ★ 페르소나: ELMDemo.role → 신원. 데모 대상은 'Member'(장하늘 프로). 간사는 기존 이간사 데이터.
   ★ 지속: sessionStorage('elmPerm.<role>') — 기존 데모 state 규약과 동일하게 세션 단위.
   ★ 이벤트: 상태 변경 시 window에 'elmpermchange' 발행 → 화면·홈이 구독해 갱신.
   재사용: window.ELMPermStore.{ persona, state, submit, decide, reset, subscribe }. */
(function () {
  var C = window.ELMCycles || {};
  var TODAY = C.TODAY ? C.TODAY.replace(/-/g, '.') : '2026.07.08';
  function clerkOf(p) { return (window.ELMPermRequest && window.ELMPermRequest.clerkOf) ? window.ELMPermRequest.clerkOf(p) : 'Lee Ganza'; }

  // ── 역할 → 파생 권한(프로젝트 역할) ──
  var PROJ_PERM = { PM: ['View', 'Write', 'Manage'], PL: ['View', 'Write'], 멤버: ['View'] };

  // ── 페르소나 정의 (역할별 신원 + 초기 데이터) ──
  //  held: Equipment 로드맵 = { mod, product, proc, role?, perms, at } · 프로젝트 = { mod, proj, role, at }
  //  reqs: { product, grants:[{proc,perm}], reason, status, at, decidedAt?, approver?, decision?, reject? }
  function seed() {
    return {
      // 간사 = 이간사 프로: Product A·B·C 전 Process 간사 + 프로젝트. (기존 my-permissions HOLD와 동일)
      'Coordinator': {
        who: { av: '이', name: '이간사 프로', dept: 'Equipment Development Team' },
        held: [
          { mod: 'Equipment 로드맵', product: 'Product A', proc: '전 공정', role: 'Coordinator', perms: ['View', 'Write', '권한 관리'], src: '역할에 따름', at: '2025.01.10' },
          { mod: 'Equipment 로드맵', product: 'Product B', proc: '전 공정', role: 'Coordinator', perms: ['View', 'Write', '권한 관리'], src: '역할에 따름', at: '2024.11.20' },
          { mod: 'Equipment 로드맵', product: 'Product C', proc: '전 공정', role: 'Coordinator', perms: ['View', 'Write', '권한 관리'], src: '역할에 따름', at: '2025.02.10' },
          { mod: '프로젝트', proj: '2026 Equipment 표준화', role: 'PL', perms: PROJ_PERM.PL, src: '역할에 따름', at: '2026.01.15' },
          { mod: '프로젝트', proj: '신규 라인 증설', role: '멤버', perms: PROJ_PERM.멤버, src: '역할에 따름', at: '2026.03.02' }
        ],
        reqs: [
          { id: 'seed-a1', product: 'Product A', grants: [{ proc: 'Process A-7', perm: 'Security' }], reason: '대외비로 지정된 요소기술 항목 확인을 위해 보안 권한이 필요합니다.', status: '대기', at: '2026.07.01' },
          { id: 'seed-a2', product: 'Product C', grants: [{ proc: 'Process C-5', perm: 'Security' }], reason: '대외비 사양 변경 검토 지원.', status: 'Approval', at: '2026.05.02', decidedAt: '2026.05.03', approver: 'Oh Jiho', decision: '대외비 검토 목적이 확인되어 승인합니다.' }
        ]
      },
      // ── 데모 대상 = 일반(장하늘 프로): Process 담당 몇 건 보유. 대기 0건(데모 중 만들어 보임). ──
      'Member': {
        who: { av: '장', name: '장하늘 프로', dept: 'Equipment Development Team' },
        held: [
          { mod: 'Equipment 로드맵', product: 'Product A', proc: 'Process A-1', role: 'Author', perms: ['View', 'Write'], src: '역할에 따름', at: '2025.02.05' },
          { mod: 'Equipment 로드맵', product: 'Product B', proc: 'Process B-5', role: 'Author', perms: ['View', 'Write'], src: '역할에 따름', at: '2025.01.20' },
          { mod: 'Equipment 로드맵', product: 'Product C', proc: 'Process C-12', role: null, perms: ['View'], src: '개별 신청', at: '2026.03.10' },
          { mod: '프로젝트', proj: '2026 Equipment 표준화', role: '멤버', perms: PROJ_PERM.멤버, src: '역할에 따름', at: '2026.01.15' }
        ],
        reqs: [
          { id: 'seed-m1', product: 'Product B', grants: [{ proc: 'Process B-2', perm: 'Security' }], reason: '대외비 항목 확인이 필요합니다.', status: '반려', at: '2026.05.02', decidedAt: '2026.05.03', approver: clerkOf('Product B'), reject: '보안 권한은 담당 지정 후 부여됩니다. 담당 지정 후 재신청하세요.' },
          { id: 'seed-m2', product: 'Product A', grants: [{ proc: 'Process A-5', perm: 'View' }], reason: '인접 Process 사양 참조가 필요합니다.', status: 'Approval', at: '2026.03.09', decidedAt: '2026.03.10', approver: clerkOf('Product A'), decision: '조회 목적이 확인되어 승인합니다.' }
        ]
      },
      // 작성자 = 서주원 프로(데모 챕터는 없지만 역할 스위처로 진입 가능 → 최소 데이터).
      'Author': {
        who: { av: '서', name: '서주원 프로', dept: 'Process Technology Team' },
        held: [
          { mod: 'Equipment 로드맵', product: 'Product A', proc: 'Process A-4', role: 'Author', perms: ['View', 'Write'], src: '역할에 따름', at: '2025.02.05' },
          { mod: 'Equipment 로드맵', product: 'Product B', proc: 'Process B-8', role: 'Author', perms: ['View', 'Write'], src: '역할에 따름', at: '2025.01.20' }
        ],
        reqs: []
      }
    };
  }

  var SEED = seed();
  var _rid = 1;
  function mkId() { return 'r' + (_rid++) + '-' + Date.now().toString(36); }

  function role() { return (window.ELMDemo && window.ELMDemo.role) || 'Coordinator'; }
  function key(r) { return 'elmPerm.' + (r || role()); }

  function load(r) {
    r = r || role();
    try {
      var raw = sessionStorage.getItem(key(r));
      if (raw) { var d = JSON.parse(raw); if (d && d.held && d.reqs) return d; }
    } catch (e) {}
    var s = SEED[r] || SEED['Coordinator'];
    return { who: s.who, held: s.held.slice(), reqs: s.reqs.map(function (x) { return Object.assign({}, x); }) };
  }
  function save(r, d) { try { sessionStorage.setItem(key(r), JSON.stringify(d)); } catch (e) {} }

  function fire() {
    // 신청 모달의 '보유중=비활성' 판정용 평탄화(Equipment 로드맵 권한만) — 항상 현재 페르소나 기준.
    var d = load();
    var grants = [];
    d.held.forEach(function (hd) { if (hd.mod === 'Equipment 로드맵' && hd.perms) hd.perms.forEach(function (pm) { grants.push({ product: hd.product, proc: hd.proc, perm: pm }); }); });
    window.ELMMyGrants = grants;
    window.dispatchEvent(new CustomEvent('elmpermchange', { detail: { role: role() } }));
  }

  // ── API ──
  function state() { return load(); }
  function persona() { return load().who; }

  // 신청 제출 → reqs 앞에 '대기' 추가. res = { grants:[{product,proc,perm}], reason, count }
  function submit(res) {
    var r = role();
    var d = load(r);
    // 제품이 섞일 수 있으나 데모는 단일 Product 신청 → 대표 제품으로 묶는다.
    var product = (res.grants[0] && res.grants[0].product) || 'Product A';
    var req = { id: mkId(), product: product, grants: res.grants.map(function (g) { return { proc: g.proc, perm: g.perm }; }), reason: res.reason, status: '대기', at: TODAY };
    d.reqs = [req].concat(d.reqs);
    save(r, d); fire();
    return req;
  }

  // 가장 오래된 대기 건을 결정 처리. decision: 'Approval' | '반려'
  function decide(decision) {
    var r = role();
    var d = load(r);
    // 대기 중 가장 오래된(=배열에서 가장 뒤) 건
    var idx = -1;
    for (var i = d.reqs.length - 1; i >= 0; i--) { if (d.reqs[i].status === '대기') { idx = i; break; } }
    if (idx < 0) return null;
    var req = d.reqs[idx];
    req.decidedAt = TODAY;
    req.approver = clerkOf(req.product);
    if (decision === 'Approval') {
      req.status = 'Approval';
      req.decision = '신청 목적이 확인되어 승인합니다.';
      // 보유 권한으로 파생 — 공정별 권한 병합(같은 공정이면 perms 합침).
      req.grants.forEach(function (g) {
        var row = d.held.filter(function (x) { return x.mod === 'Equipment 로드맵' && x.product === req.product && x.proc === g.proc; })[0];
        if (row) { if (row.perms.indexOf(g.perm) < 0) row.perms = row.perms.concat(g.perm); }
        else d.held.push({ mod: 'Equipment 로드맵', product: req.product, proc: g.proc, role: null, perms: [g.perm], src: '개별 신청', at: TODAY });
      });
    } else {
      req.status = '반려';
      req.reject = '신청 사유가 승인 기준에 부합하지 않습니다. 담당 지정 후 재신청하세요.';
    }
    save(r, d); fire();
    return { req: req, decision: decision };
  }

  function pendingCount() { return load().reqs.filter(function (x) { return x.status === '대기'; }).length; }

  function reset() { var r = role(); try { sessionStorage.removeItem(key(r)); } catch (e) {} fire(); }

  window.ELMPermStore = {
    state: state, persona: persona, submit: submit, decide: decide,
    pendingCount: pendingCount, reset: reset, PROJ_PERM: PROJ_PERM
  };

  // 첫 로드 시 ELMMyGrants 초기화(신청 모달이 곧바로 참조)
  fire();
})();
