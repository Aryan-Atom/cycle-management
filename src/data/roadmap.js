/* Equipment 로드맵 — 샘플 데이터(단일 출처). 실데이터/인터랙션은 추후 이 구조에 맞춰 교체.
   · 위계: 제품(고정) > MTS 그룹(설비를 포함) > Equipment 레인 > 로드맵 아이템(요소기술/차수)
   · 분기 인덱스: 2025 1Q = 0 … 2029 4Q = 19 (start = 시작 분기, span = 분기 수)
   · 아이템 type(변경유형): 'new'|'modify'|'delete'|null · status: 'draft'|'reg'|null
   · look(외형): 'confirmed'(회색채움)|'deleted'(흐림)|null(기본) · lane: 세로 레인(0=메인) · parent: 연결선 부모 키 */
(function () {
  var YEARS = [2026, 2027, 2028, 2029, 2030];

  // Product 구간 막대 (헤더) — 월 단위(0–59). 빈 화면과 동일 모델.
  var PRODUCT_BARS = [
    { id: 'pb1', name: 'Product A', desc: '규격 A', start: 0, span: 24 },
    { id: 'pb2', name: 'Product B', desc: '규격 A', start: 36, span: 12 },
    { id: 'pb3', name: 'Product A', desc: '규격 A', start: 48, span: 12 }
  ];

  // MTS 지표 — 목표값은 월 위치 포인트(points). 빈 화면과 동일 모델.
  var MTS_A = { id: 'mA', label: 'MTS A', unit: '%', points: [{ id: 'pA1', m: 0, value: '0.85' }, { id: 'pA2', m: 24, value: '0.85' }, { id: 'pA3', m: 48, value: '0.85' }] };
  var MTS_B = { id: 'mB', label: 'MTS B', unit: 'ppm/℃', points: [{ id: 'pB1', m: 6, value: '0.85' }, { id: 'pB2', m: 30, value: '0.85' }] };
  var MTS_C = { id: 'mC', label: 'MTS C', unit: '%', points: [{ id: 'pC1', m: 0, value: '0.85' }, { id: 'pC2', m: 36, value: '0.85' }] };
  var MTS_D = { id: 'mD', label: 'MTS D', unit: 'ppm/℃', points: [{ id: 'pD1', m: 12, value: '0.85' }, { id: 'pD2', m: 48, value: '0.85' }] };

  // Equipment 레인 — 요소기술(자식)은 대상 Equipment N-노드가 시작하기 전에 완료(finish-to-start). 좌측·하단에 배치.
  var EQ1 = {
    id: 'eq1', label: 'Equipment. 1', sub: 'Process A-1',
    items: [
      { key: 'e1n0', start: 0, span: 2, lane: 0, look: 'confirmed', title: '기존 성형기 표준 라인', s: '지표 0.0' },
      { key: 'e1base', parent: 'e1n1', start: 1, span: 2, lane: 1, title: '요소 기술 A', s: '지표 0.0' },
      { key: 'e1n1', start: 4, span: 4, lane: 0, type: 'new', status: 'draft', title: '고속 정밀 성형기 신규 도입 프로젝트', s: '지표 0.0' },
      { key: 'e1spec', parent: 'e1n2', start: 5, span: 2, lane: 1, type: 'modify', status: 'draft', title: '요소 기술 B', s: '지표 0.0' },
      { key: 'e1mod', parent: 'e1n2', start: 5, span: 2, lane: 2, type: 'new', status: 'draft', title: '요소 기술 C', s: '지표 0.0' },
      { key: 'e1n2', start: 8, span: 4, lane: 0, type: 'modify', status: 'reg', title: '성형기 정밀도 개선', s: '지표 0.0' },
      { key: 'e1aux', parent: 'e1n3', start: 9, span: 2, lane: 1, type: 'modify', status: 'draft', title: '요소 기술 D', s: '지표 0.0' },
      { key: 'e1del', parent: 'e1n3', start: 9, span: 2, lane: 2, type: 'delete', look: 'deleted', title: '요소 기술 E', s: '지표 0.0' },
      { key: 'e1n3', start: 12, span: 4, lane: 0, type: 'new', status: 'draft', title: '차세대 자동 검사 Equipment 도입', s: '지표 0.0' }
    ]
  };
  var EQ2 = {
    id: 'eq2', label: 'Equipment. 2', sub: 'Process A-1',
    items: [
      { key: 'e2n0', start: 0, span: 8, lane: 0, title: '기존 검사 Equipment 표준 라인', s: '지표 0.0' },
      { key: 'e2base', parent: 'e2n2', start: 5, span: 2, lane: 1, type: 'modify', status: 'draft', title: '요소 기술 F', s: '지표 0.0' },
      { key: 'e2n2', start: 8, span: 4, lane: 0, type: 'modify', status: 'reg', title: '검사 Equipment 자동화 개선', s: '지표 0.0' },
      { key: 'e2opt', parent: 'e2n3', start: 9, span: 2, lane: 1, title: '요소 기술 G', s: '지표 0.0' },
      { key: 'e2aux', parent: 'e2n3', start: 9, span: 2, lane: 2, title: '요소 기술 D', s: '지표 0.0' },
      { key: 'e2n3', start: 12, span: 4, lane: 0, type: 'new', status: 'draft', title: '고효율 냉각 시스템 교체', s: '지표 0.0' }
    ]
  };
  var EQ3 = {
    id: 'eq3', label: 'Equipment. 3', sub: 'Process A-1',
    items: [
      { key: 'e3n0', start: 0, span: 4, lane: 0, title: '기존 혼합 Equipment 표준 라인', s: '지표 0.0' },
      { key: 'e3base', parent: 'e3n1', start: 1, span: 2, lane: 1, title: '요소 기술 A', s: '지표 0.0' },
      { key: 'e3n1', start: 4, span: 4, lane: 0, type: 'new', status: 'draft', title: '스마트 Process 제어 시스템 구축', s: '지표 0.0' },
      { key: 'e3spec', parent: 'e3n2', start: 5, span: 2, lane: 1, type: 'modify', status: 'draft', title: '요소 기술 B', s: '지표 0.0' },
      { key: 'e3n2', start: 8, span: 4, lane: 0, type: 'modify', status: 'reg', title: '혼합 Equipment 수율 개선', s: '지표 0.0' }
    ]
  };

  // MTS 그룹 — 헤더(타겟 지표 MTS A/B) + 소속 Equipment 레인
  var GROUPS = [
    { id: 'gA', metrics: [MTS_A, MTS_B], equips: [EQ1, EQ2] },
    { id: 'gB', metrics: [MTS_C, MTS_D], equips: [EQ3] }
  ];

  // 테이블 뷰 행 — 타임라인(GROUPS)의 아이템 박스와 1:1 매칭(개수·제목·상태·변경유형 동일, 단일 출처).
  //  Equipment 레인(lane 0)의 아이템 박스 = kind '설비' · 하위 요소기술(lane 1+) = kind '요소기술'(sub=true).
  var TABLE = [
    { kind: '설비', sub: false, title: 'N+0 · 기존 성형기 표준 라인', equip: 'Equipment. 1', status: 'reg', change: null, div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-01-05 10:00' },
    { kind: '요소기술', sub: true, title: '요소 기술 A', equip: 'Equipment. 1', status: 'reg', change: null, div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-01-08 11:20' },
    { kind: '설비', sub: false, title: 'N+1 · 고속 정밀 성형기 신규 도입 프로젝트', equip: 'Equipment. 1', status: 'draft', change: 'new', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-11 09:15' },
    { kind: '요소기술', sub: true, title: '요소 기술 B', equip: 'Equipment. 1', status: 'draft', change: 'modify', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-14 09:18' },
    { kind: '요소기술', sub: true, title: '요소 기술 C', equip: 'Equipment. 1', status: 'draft', change: 'new', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-14 11:05' },
    { kind: '설비', sub: false, title: 'N+2 · 성형기 정밀도 개선', equip: 'Equipment. 1', status: 'reg', change: 'modify', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-14 16:02' },
    { kind: '요소기술', sub: true, title: '요소 기술 D', equip: 'Equipment. 1', status: 'draft', change: 'modify', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-14 13:52' },
    { kind: '요소기술', sub: true, title: '요소 기술 E', equip: 'Equipment. 1', status: 'reg', change: 'delete', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-14 14:20' },
    { kind: '설비', sub: false, title: 'N+3 · 차세대 자동 검사 Equipment 도입', equip: 'Equipment. 1', status: 'draft', change: 'new', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-15 17:30' },
    { kind: '설비', sub: false, title: 'N+0 · 기존 검사 Equipment 표준 라인', equip: 'Equipment. 2', status: 'reg', change: null, div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-01-06 10:40' },
    { kind: '요소기술', sub: true, title: '요소 기술 F', equip: 'Equipment. 2', status: 'draft', change: 'modify', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-12 15:33' },
    { kind: '설비', sub: false, title: 'N+1 · 검사 Equipment 자동화 개선', equip: 'Equipment. 2', status: 'reg', change: 'modify', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-14 16:02' },
    { kind: '요소기술', sub: true, title: '요소 기술 G', equip: 'Equipment. 2', status: 'reg', change: null, div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-11 17:44' },
    { kind: '요소기술', sub: true, title: '요소 기술 D', equip: 'Equipment. 2', status: 'reg', change: null, div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-11 18:07' },
    { kind: '설비', sub: false, title: 'N+2 · 고효율 냉각 시스템 교체', equip: 'Equipment. 2', status: 'draft', change: 'new', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-16 13:10' },
    { kind: '설비', sub: false, title: 'N+0 · 기존 혼합 Equipment 표준 라인', equip: 'Equipment. 3', status: 'reg', change: null, div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-01-04 09:50' },
    { kind: '요소기술', sub: true, title: '요소 기술 A', equip: 'Equipment. 3', status: 'reg', change: null, div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-01-07 10:30' },
    { kind: '설비', sub: false, title: 'N+1 · 스마트 Process 제어 시스템 구축', equip: 'Equipment. 3', status: 'draft', change: 'new', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-09 11:00' },
    { kind: '요소기술', sub: true, title: '요소 기술 B', equip: 'Equipment. 3', status: 'draft', change: 'modify', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-10 11:58' },
    { kind: '설비', sub: false, title: 'N+2 · 혼합 Equipment 수율 개선', equip: 'Equipment. 3', status: 'reg', change: 'modify', div: '분류 A', product: 'Product A', proc: 'Process A-1', author: '담당자 A', team: 'Equipment Development Team', at: '2025-02-10 09:12' }
  ];

  // 사이드시트 상세 데이터 (요소기술 / 설비)
  var DETAIL = {
    tech: {
      cat: 'Element Tech', title: '요소 기술 C', type: 'new', status: 'draft',
      ver: 'Ver. 1.0', author: '홍길동 프로 / 설비개발팀', at: '2025-10-22  19:07',
      info: { div: '분류 A', biz: 'Product A', proc: 'Process A-1' },
      equips: [['Equipment 1', 'Equipment A (N+2)'], ['Equipment 2', 'Equipment A (N+3)']],
      overview: [['개발 목적', '신Product 대응'], ['개발 유형', '사내 개발'], ['기대 효과', '수율 향상, 성능 향상']],
      goals: [['품질', '지표 A', '-', '0.0', '0.0']],
      plan: [['1', '2024.12', '단계 1'], ['2', '2025.01', '단계 2'], ['3', '2025.03', '단계 3']],
      history: [
        { ver: 'Ver. 10.0', at: '2025.10.22 19:07', author: '담당자 A' },
        { ver: 'Ver. 9.0', at: '2025.10.20 10:34', author: '담당자 A' },
        { ver: 'Ver. 8.0', at: '2025.10.19 16:02', author: '담당자 A' },
        { ver: 'Ver. 7.0', at: '2025.10.19 09:47', author: '담당자 A' },
        { ver: 'Ver. 6.0', at: '2025.10.18 14:20', author: '담당자 A' },
        { ver: 'Ver. 5.0', at: '2025.10.17 11:55', author: '담당자 A' },
        { ver: 'Ver. 4.0', at: '2025.10.17 09:10', author: '담당자 A' },
        { ver: 'Ver. 3.0', at: '2025.10.16 15:40', author: '담당자 A' },
        { ver: 'Ver. 2.0', at: '2025.10.16 10:05', author: '담당자 A' },
        { ver: 'Ver. 1.0', at: '2025.10.15 09:02', author: '담당자 A' }
      ],
      changes: [
        { author: '홍길동 프로', team: 'Equipment Development Team', date: '2025.10.22',
          devType: { from: '사외 개발 (공동)', to: '사내 개발' },
          schedule: { from: '2025.09 목표', to: '2025.10 목표' },
          reason: 'Equipment 반입 일정이 지연되어 계획을 한 달 순연했습니다.' }
      ],
      related: [
        { group: 'MTS', kind: 'mts', items: [['MTS A', '목표 0.0']] },
        { group: '설비', kind: 'item', items: [
          { equip: 'Equipment A', n: 'N+2', title: '성형기 정밀도 개선', type: 'modify', status: 'reg', metric: '지표 A · 0.0' },
          { equip: 'Equipment A', n: 'N+3', title: '차세대 자동 검사 Equipment 도입', type: 'new', status: 'draft', metric: '지표 A · 0.0' }
        ] }
      ],
      comments: [
        { author: '담당자 C', time: '2일 전', text: '이 부분 스펙 확인 부탁드립니다.', replies: [
          { author: '담당자 A', time: '1일 전', text: '확인했습니다, 문제 없어요.', depth: 1 },
          { author: '담당자 C', time: '방금', text: '감사합니다!', depth: 2 }
        ] }
      ],
      prose: [
        '로렘 입숨 돌로르 시트 아메트, 콘섹테투르 아디피싱 엘리트. 세드 도 에이우스모드 템포르 인시디둔트 우트 라보레 에트 돌로레 마그나 알리쿠아. 우트 에님 아드 미니모 베니암.',
        '두이스 아우테 이루레 돌로르 인 레프레헨데리트 인 볼룹타테 벨리트 에세 킬룸 돌로레 에우 푸기아트 눌라 파리아투르. 엑스셉테우르 신트 옵카에카트 쿠피다타트 논 프로이덴트, 순트 인 쿨파 쿠이 오피시아.'
      ],
      bullets: [
        '로렘 입숨 돌로르 시트 아메트 콘섹테투르 아디피싱 엘리트 세드',
        '두이스 아우테 이루레 돌로르 인 레프레헨데리트 볼룹타테',
        '엑스셉테우르 신트 옵카에카트 쿠피다타트 논 프로이덴트'
      ]
    },
    equip: {
      cat: '설비', title: 'Equipment A (N+3)', type: 'modify', status: 'reg',
      ver: 'Ver. 1.0', author: '담당자 B / OO팀', at: '2025-10-22  19:07',
      info: { div: '분류 A', biz: 'Product A', proc: 'Process A-1' },
      relation: [['Equipment 타입', 'Equipment. 1']],
      techs: [['기술 1', '요소 기술 C'], ['기술 2', 'MTS A']],
      overview: [['개발 목적', '신Product 대응'], ['개발 유형', '사내 개발'], ['기대 효과', '수율 향상, 성능 향상']],
      goals: [['품질', '지표 A', '', 'X < 0.9', 'X < 0.8'], ['수율', '지표 B', '', 'X < 4.0', 'X < 4.5'], ['생산성', '지표 C', '', '2개소 적용', '1개소 적용']],
      plan: [['1', '2024.12', '단계 1'], ['2', '2025.01', '단계 2'], ['3', '2025.03', '단계 3']],
      history: [
        { ver: 'Ver. 10.0', at: '2025.10.22 19:07', author: '담당자 B' },
        { ver: 'Ver. 9.0', at: '2025.10.20 13:22', author: '담당자 B' },
        { ver: 'Ver. 8.0', at: '2025.10.19 17:48', author: '담당자 B' },
        { ver: 'Ver. 7.0', at: '2025.10.19 10:15', author: '담당자 B' },
        { ver: 'Ver. 6.0', at: '2025.10.18 14:11', author: '담당자 B' },
        { ver: 'Ver. 5.0', at: '2025.10.17 16:30', author: '담당자 B' },
        { ver: 'Ver. 4.0', at: '2025.10.17 09:52', author: '담당자 B' },
        { ver: 'Ver. 3.0', at: '2025.10.16 14:05', author: '담당자 B' },
        { ver: 'Ver. 2.0', at: '2025.10.16 09:30', author: '담당자 B' },
        { ver: 'Ver. 1.0', at: '2025.10.15 09:40', author: '담당자 B' }
      ],
      changes: [
        { author: '담당자 B', team: 'OO팀', date: '2025.10.22',
          devType: { from: '도입', to: '사내 개발' },
          schedule: { from: '2025.11 목표', to: '2025.10 목표' },
          reason: 'Process 병목 해소를 위해 일정을 한 달 앞당겼습니다.' }
      ],
      related: [
        { group: 'MTS', kind: 'mts', items: [['MTS A', '목표 0.0']] },
        { group: 'Element Tech', kind: 'item', items: [
          { equip: 'Equipment A', n: 'N+3', title: '요소 기술 C', type: 'new', status: 'draft', metric: '지표 A · 0.0' },
          { equip: 'Equipment A', n: 'N+3', title: '요소 기술 E', type: 'delete', status: 'reg', metric: '지표 A · 0.0' }
        ] }
      ],
      comments: [
        { author: '담당자 C', time: '3일 전', text: '코멘트 내용입니다.' }
      ],
      prose: [
        '로렘 입숨 돌로르 시트 아메트, 콘섹테투르 아디피싱 엘리트. 세드 도 에이우스모드 템포르 인시디둔트 우트 라보레 에트 돌로레 마그나 알리쿠아 우트 에님 아드 미니모.'
      ],
      bullets: [
        '로렘 입숨 돌로르 시트 아메트 콘섹테투르 아디피싱 엘리트',
        '두이스 아우테 이루레 돌로르 인 레프레헨데리트 볼룹타테'
      ]
    }
  };

  window.ELMRoadmap = {
    YEARS: YEARS, PRODUCT_BARS: PRODUCT_BARS, GROUPS: GROUPS, TABLE: TABLE, DETAIL: DETAIL,
    QN: 20,                                  // 전체 분기 수
    pct: function (n) { return (n / 20 * 100); }  // 분기 인덱스 → 트랙 내 %
  };
})();
