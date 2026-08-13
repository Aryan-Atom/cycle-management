/* ───────────────────────────────────────────────────────────────
   ELM 차수 데이터 — 단일 출처(Single Source of Truth)
   · 리스트(operator-cycles) · 상세(operator-cycle-detail) · 생성(create-cycle)이
     모두 이 모듈을 읽어 같은 레코드를 본다 → 리스트↔상세 불일치 제거.
   · 사용자가 만든 차수는 sessionStorage에 저장 → 상세에서도 동일하게 열린다.
   · routes.js 다음, 페이지 스크립트보다 먼저 로드할 것.
   ─────────────────────────────────────────────────────────────── */
(function () {
  var ME = 'Lee Ganza';
  var PRODUCTS = ['Product A', 'Product B', 'Product C'];
  // 일반(멤버)이 맡은 Process — 사이드바 '내 로드맵' 단일 출처(홈·로드맵 모듈 공용).
  //  · name = 공정(사양 카탈로그의 공정명) · product = 소속 Product · cid = 그 공정이 속한 차수
  var MEMBER_PROC = [
    { name: 'Process A-3', product: 'Product A', cid: 'Product A-8' },
    { name: 'Process A-4', product: 'Product A', cid: 'Product A-8' },
    { name: 'Process A-5', product: 'Product A', cid: 'Product A-8' }
  ];
  // 데모 기준일(오늘) — 전 페이지 공유. D-day·지연 판정이 모두 이 값을 기준으로 계산된다.
  var TODAY = '2026.06.21';

  // 기준 차수(BASE) — 데모 시나리오의 단일 출처.
  //  · 담당 간사 = 전부 이간사(나). 홈·리스트·상세가 모두 이 레코드를 읽는다.
  //  · 기간 중: 진행 2건(Product A 8차 61%·Product C 5차 68%) + 예정 1건(Product A 9차) = 운영 중 3건.
  //  · 기간 외: applyPeriod()가 진행/예정을 배포(100%)로 접어 활성 차수 0건으로 일치시킨다.
  //  · Product A 8차(진행 61%) = 상세 워크플로 데모의 기준 차수(CANON).
  var BASE = [
    { product:'Product A', no:9, name:'2026년 하반기 정기수립', stage:'Planned', rate:0,   start:'2026.07.01', end:'2026.09.30', clerk:'Lee Ganza' },
    { product:'Product A', no:8, name:'2026년 상반기 정기수립', stage:'In Progress', rate:61,  start:'2026.03.02', end:'2026.07.03', clerk:'Lee Ganza' },
    { product:'Product A', no:7, name:'2025년 하반기 정기수립', stage:'Deployed', rate:100, start:'2025.09.01', end:'2025.12.05', clerk:'Lee Ganza' },
    { product:'Product A', no:6, name:'2025년 2차 수시수립',    stage:'Deployed', rate:100, start:'2025.06.16', end:'2025.08.01', clerk:'Lee Ganza' },
    { product:'Product A', no:5, name:'2025년 상반기 정기수립', stage:'Deployed', rate:100, start:'2025.02.24', end:'2025.05.30', clerk:'Lee Ganza' },
    { product:'Product B', no:6, name:'2026년 상반기 정기수립', stage:'Deployed', rate:100, start:'2026.02.16', end:'2026.05.22', clerk:'Lee Ganza' },
    { product:'Product B', no:5, name:'2025년 하반기 정기수립', stage:'Deployed', rate:100, start:'2025.09.01', end:'2025.12.05', clerk:'Lee Ganza' },
    { product:'Product C', no:5, name:'2026년 상반기 정기수립', stage:'In Progress', rate:68,  start:'2026.04.06', end:'2026.06.25', deploy:'2026.06.28', clerk:'Lee Ganza' },
    { product:'Product C', no:4, name:'2025년 하반기 정기수립', stage:'Deployed', rate:100, start:'2025.09.08', end:'2025.12.12', clerk:'Lee Ganza' },
    { product:'Product C', no:3, name:'2025년 상반기 정기수립', stage:'Deployed', rate:100, start:'2025.03.03', end:'2025.06.06', clerk:'Lee Ganza' }
  ];

  var KEY = 'elmCreatedCycles';
  function loadCreated() {
    try { var a = JSON.parse(sessionStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function saveCreated(arr) { try { sessionStorage.setItem(KEY, JSON.stringify(arr)); } catch (e) {} }

  function id(c) { return c.product + '-' + c.no; }
  // 데모 '작성 기간' 렌즈(단일 출처). 기간 외에는 BASE의 진행/예정 차수를 배포(100%)로 접어
  //  홈·리스트·상세가 모두 "활성 차수 0건"으로 일치하게 만든다. (내가 새로 만든 생성분은 접지 않음)
  function curPeriod() { try { return sessionStorage.getItem('elmDemoPeriod') || 'off'; } catch (e) { return 'off'; } }
  function applyPeriod(list) {
    if (curPeriod() !== 'off') return list;
    return list.map(function (c) {
      return (c.stage === 'In Progress' || c.stage === 'Planned') ? Object.assign({}, c, { stage: 'Deployed', rate: 100 }) : c;
    });
  }
  function baseView() { return applyPeriod(BASE); }
  // 생성분이 위(최신), 그 아래 BASE(기간 렌즈 적용)
  function all() { return loadCreated().concat(baseView()); }
  function get(cid) { var a = all(); for (var i = 0; i < a.length; i++) { if (id(a[i]) === cid) return a[i]; } return null; }
  function nextNo(product) { return all().filter(function (c) { return c.product === product; }).reduce(function (m, c) { return Math.max(m, c.no); }, 0) + 1; }
  // 데모에선 '방금 생성한 1건'만 유지(누적 방지). 새로 만들면 이전 생성분을 대체한다.
  function add(rec) { saveCreated([rec]); return rec; }
  function removeCreated(cid) { var a = loadCreated().filter(function (c) { return id(c) !== cid; }); saveCreated(a); }
  function clearCreated() { saveCreated([]); }
  function createdCount() { return loadCreated().length; }

  // 새 페이지 로드(새로고침) 시 생성 차수를 자동 초기화 — 데모 반복 시 누적·차수번호 증가 방지.
  //  (SPA 화면 전환은 리로드가 아니므로 생성→리스트 흐름은 유지되고, 새로고침에서만 리셋된다.)
  clearCreated();

  // 차수 상태 → 워크플로 스텝 인덱스(생성0·작성1·마감2·리뷰3·승인4·배포5).
  // 신규/예정 = 생성 단계(일정 공지 전), 진행 = 작성, 100% = 리뷰, 승인/배포는 그대로.
  function stageIdxOf(c) {
    var s = c.stage;
    if (s === 'Deployed') return 5;
    if (s === 'Approval') return 4;
    if (s === 'Planned') return 0;          // 생성
    if ((c.rate || 0) >= 100) return 3;  // 리뷰
    return 1;                            // 작성
  }

  // 간사 본인(ME)이 담당(clerk)해 온 제품만 — 홈 사이드바 '내 로드맵'용.
  function myProducts() {
    var seen = {}, out = [];
    PRODUCTS.forEach(function (p) {
      if (BASE.some(function (c) { return c.product === p && c.clerk === ME; }) && !seen[p]) { seen[p] = 1; out.push(p); }
    });
    return out.length ? out : PRODUCTS.slice();
  }

  // Product → Process 카탈로그(단일 출처). 각 제품은 15개 Process 'Process X-1'..'Process X-15'를 갖는다.
  //  · letterOf('Product A') = 'A' · procName('Product A', 4) = 'Process A-4' · procsFor('Product B') = ['Process B-1'..'Process B-15']
  var PROC_LETTER = { 'Product A': 'A', 'Product B': 'B', 'Product C': 'C' };
  var PROC_COUNT = 15;
  function letterOf(product) { return PROC_LETTER[product] || 'A'; }
  function procName(product, idx) { return 'Process ' + letterOf(product) + '-' + idx; }
  function procsFor(product) { var L = letterOf(product), a = []; for (var i = 1; i <= PROC_COUNT; i++) a.push('Process ' + L + '-' + i); return a; }

  // 인물 → 소속(부서) 단일 출처. 승인자·담당자 표기에서 동명이인 구분에 사용.
  var DEPT = { 'Lee Ganza': 'Equipment Development Team', 'Kim Doyoon': 'Equipment Development Team', 'Park Minsu': 'Equipment Planning Team', 'Jung Woosung': 'Equipment Development Team', 'Yoon Seojun': 'Equipment Development Team', 'Shin Woojin': 'Process Technology Team', 'Choi Sunho': 'Equipment Development Team', 'Oh Jiho': 'Process Technology Team', 'Jang Haneul': 'Equipment Development Team', 'Seo Juwon': 'Process Technology Team', 'Kwon Narae': 'Quality Assurance Team', 'Jo Minji': 'Equipment Development Team', 'Han Jimin': 'Quality Assurance Team', 'Lim Jaehyun': 'Quality Assurance Team' };
  function deptOf(name) { return DEPT[name] || '—'; }

  window.ELMCycles = {
    ME: ME, PRODUCTS: PRODUCTS, MEMBER_PROC: MEMBER_PROC, myProducts: myProducts, BASE: BASE, TODAY: TODAY,
    PROC_COUNT: PROC_COUNT, letterOf: letterOf, procName: procName, procsFor: procsFor, DEPT: DEPT, deptOf: deptOf,
    all: all, get: get, id: id, add: add, nextNo: nextNo, removeCreated: removeCreated, clearCreated: clearCreated, createdCount: createdCount,
    stageIdxOf: stageIdxOf
  };
})();
