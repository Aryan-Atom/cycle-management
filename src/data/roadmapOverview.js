/* Equipment 로드맵 · 개요(전체 Process 조망) — 샘플 데이터.
   · 간사 전용 화면의 데이터 출처. 공정별 설비를 모아 보여주되, 기본 노출은 "핵심 설비"로 지정된 것만.
   · 핵심 Equipment 지정: 간사가 화면 내 "Equipment 지정" 모드에서 고른다 (Product 단위 — 데모에선 전역 1세트로 단순화).
   · 아이템 좌표는 roadmap-data.js와 동일한 분기 인덱스(0=올해 1Q … 19=+4개년 4Q) 축을 공유한다.
   · picked: true = 핵심 설비로 지정되어 기본 개요에 노출. false = 서랍 안(지정 모드에서만 보임). */
(function () {
  var PROCS = ['Process A-1', 'Process A-2', 'Process A-3', 'Process A-4', 'Process A-5', 'Process A-6', 'Process A-7', 'Process A-8', 'Process A-9', 'Process A-10'];

  function eq(id, proc, label, picked, items) { return { id: id, proc: proc, label: label, picked: picked, items: items }; }
  function it(key, start, span, extra) {
    var base = { key: key, start: start, span: span, lane: 0 };
    return Object.assign(base, extra || {});
  }

  var S = 'Indicator 0.0';
  var EQUIPS = [
    // 배치
    eq('ov-b1', 'Process A-1', 'Equipment. 1', true, [
      it('ov-b1-0', 0, 2, { look: 'confirmed', title: 'N+0', desc: 'Existing molding machine — standard line', s: S }),
      it('ov-b1-1', 4, 4, { type: 'new', title: 'N+1', desc: 'New high-speed precision molding machine', s: S }),
      it('ov-b1-2', 12, 4, { type: 'modify', title: 'N+2', desc: 'Molding machine precision improvement', s: S })
    ]),
    eq('ov-b2', 'Process A-1', 'Equipment. 2', true, [
      it('ov-b2-0', 0, 8, { title: 'N+0', desc: 'Existing inspection equipment — standard line', s: S }),
      it('ov-b2-1', 8, 4, { type: 'modify', title: 'N+2', desc: 'Inspection equipment automation upgrade', s: S }),
      it('ov-b2-2', 14, 4, { type: 'new', title: 'N+3', desc: 'High-efficiency cooling system replacement', s: S })
    ]),
    eq('ov-b3', 'Process A-1', 'Equipment. 3', false, [
      it('ov-b3-0', 0, 4, { title: 'N+0', desc: 'Existing mixing equipment — standard line', s: S }),
      it('ov-b3-1', 12, 4, { type: 'new', title: 'N+1', desc: 'Smart process control system build-out', s: S })
    ]),
    eq('ov-b4', 'Process A-1', 'Equipment. 4', false, [it('ov-b4-0', 2, 4, { type: 'new', title: 'N+1', desc: 'New batch equipment introduction', s: S })]),

    // PRE COAT
    eq('ov-p1', 'Process A-2', 'Equipment. 5', true, [
      it('ov-p1-0', 0, 5, { title: 'N+0', desc: 'Existing coating equipment — standard line', s: S }),
      it('ov-p1-1', 5, 3, { type: 'modify', title: 'N+1', desc: 'Coating uniformity improvement', s: S }),
      it('ov-p1-2', 13, 3, { type: 'new', title: 'N+2', desc: 'Next-gen coating equipment introduction', s: S })
    ]),
    eq('ov-p2', 'Process A-2', 'Equipment. 6', false, [it('ov-p2-0', 1, 4, { title: 'N+0', desc: 'Existing coating equipment — standard line', s: S })]),
    eq('ov-p3', 'Process A-2', 'Equipment. 7', false, [it('ov-p3-0', 3, 4, { type: 'new', title: 'N+1', desc: 'New coating equipment introduction', s: S })]),

    // 소성
    eq('ov-s1', 'Process A-8', 'Equipment. 8', true, [
      it('ov-s1-0', 0, 6, { title: 'N+0', desc: 'Existing kiln — standard line', s: S }),
      it('ov-s1-1', 9, 3, { type: 'new', title: 'N+1', desc: 'Kiln automation equipment introduction', s: S }),
      it('ov-s1-2', 16, 3, { type: 'modify', title: 'N+2', desc: 'Kiln thermal efficiency improvement', s: S })
    ]),
    eq('ov-s2', 'Process A-8', 'Equipment. 9', false, [it('ov-s2-0', 0, 6, { title: 'N+0', desc: 'Existing kiln — standard line', s: S })]),
    eq('ov-s3', 'Process A-8', 'Equipment. 10', false, [it('ov-s3-0', 2, 4, { type: 'modify', title: 'N+1', desc: 'Kiln temperature control improvement', s: S })]),

    // 혼합
    eq('ov-m1', 'Process A-3', 'Equipment. 11', true, [
      it('ov-m1-0', 0, 4, { title: 'N+0', desc: 'Existing mixing equipment — standard line', s: S }),
      it('ov-m1-1', 6, 3, { type: 'new', title: 'N+1', desc: 'Mixing process control system build-out', s: S }),
      it('ov-m1-2', 12, 4, { type: 'modify', title: 'N+2', desc: 'Mixing equipment yield improvement', s: S })
    ]),
    eq('ov-m2', 'Process A-3', 'Equipment. 12', false, [it('ov-m2-0', 1, 3, { title: 'N+0', desc: 'Existing mixing equipment — standard line', s: S })]),
    eq('ov-m3', 'Process A-3', 'Equipment. 13', false, [it('ov-m3-0', 4, 4, { type: 'modify', title: 'N+1', desc: 'Mixing ratio precision improvement', s: S })]),

    // 성형
    eq('ov-f1', 'Process A-4', 'Equipment. 14', true, [
      it('ov-f1-0', 0, 5, { title: 'N+0', desc: 'Existing molding machine — standard line', s: S }),
      it('ov-f1-1', 8, 4, { type: 'new', title: 'N+1', desc: 'New high-speed precision molding machine', s: S }),
      it('ov-f1-2', 14, 4, { type: 'new', title: 'N+2', desc: 'Next-gen automated molding equipment introduction', s: S })
    ]),
    eq('ov-f2', 'Process A-4', 'Equipment. 15', false, [it('ov-f2-0', 2, 4, { title: 'N+0', desc: 'Existing molding machine — standard line', s: S })]),
    eq('ov-f3', 'Process A-4', 'Equipment. 16', false, [it('ov-f3-0', 5, 3, { type: 'delete', look: 'deleted', title: 'Scheduled for removal', desc: 'Retiring aged molding machine', s: S })]),

    // 인쇄
    eq('ov-i1', 'Process A-6', 'Equipment. 17', true, [
      it('ov-i1-0', 0, 6, { title: 'N+0', desc: 'Existing printing equipment — standard line', s: S }),
      it('ov-i1-1', 10, 3, { type: 'modify', title: 'N+1', desc: 'Print resolution improvement', s: S }),
      it('ov-i1-2', 16, 3, { type: 'new', title: 'N+2', desc: 'High-precision printing equipment introduction', s: S })
    ]),
    eq('ov-i2', 'Process A-6', 'Equipment. 18', false, [it('ov-i2-0', 1, 5, { title: 'N+0', desc: 'Existing printing equipment — standard line', s: S })]),

    // 적층
    eq('ov-l1', 'Process A-7', 'Equipment. 19', true, [
      it('ov-l1-0', 0, 4, { title: 'N+0', desc: 'Existing lamination equipment — standard line', s: S }),
      it('ov-l1-1', 4, 4, { type: 'new', title: 'N+1', desc: 'Lamination automation equipment introduction', s: S }),
      it('ov-l1-2', 12, 4, { type: 'modify', title: 'N+2', desc: 'Lamination precision improvement', s: S })
    ]),
    eq('ov-l2', 'Process A-7', 'Equipment. 20', false, [it('ov-l2-0', 2, 3, { title: 'N+0', desc: 'Existing lamination equipment — standard line', s: S })]),
    eq('ov-l3', 'Process A-7', 'Equipment. 21', false, [it('ov-l3-0', 6, 4, { type: 'modify', title: 'N+1', desc: 'Lamination thickness uniformity improvement', s: S })]),

    // 소결
    eq('ov-n1', 'Process A-9', 'Equipment. 22', true, [
      it('ov-n1-0', 0, 7, { title: 'N+0', desc: 'Existing sintering furnace — standard line', s: S }),
      it('ov-n1-1', 11, 4, { type: 'new', title: 'N+1', desc: 'New sintering furnace introduction', s: S }),
      it('ov-n1-2', 16, 3, { type: 'modify', title: 'N+2', desc: 'Sintering furnace temperature uniformity improvement', s: S })
    ]),
    eq('ov-n2', 'Process A-9', 'Equipment. 23', false, [it('ov-n2-0', 0, 7, { title: 'N+0', desc: 'Existing sintering furnace — standard line', s: S })]),

    // 도금
    eq('ov-d1', 'Process A-5', 'Equipment. 24', true, [
      it('ov-d1-0', 0, 5, { title: 'N+0', desc: 'Existing plating equipment — standard line', s: S }),
      it('ov-d1-1', 7, 3, { type: 'modify', title: 'N+1', desc: 'Plating uniformity improvement', s: S }),
      it('ov-d1-2', 14, 3, { type: 'modify', title: 'N+2', desc: 'Plating thickness precision improvement', s: S })
    ]),
    eq('ov-d2', 'Process A-5', 'Equipment. 25', false, [it('ov-d2-0', 1, 4, { title: 'N+0', desc: 'Existing plating equipment — standard line', s: S })]),
    eq('ov-d3', 'Process A-5', 'Equipment. 26', false, [it('ov-d3-0', 3, 3, { type: 'new', title: 'N+1', desc: 'New plating equipment introduction', s: S })]),

    // 검사
    eq('ov-c1', 'Process A-10', 'Equipment. 27', true, [
      it('ov-c1-0', 0, 4, { title: 'N+0', desc: 'Existing inspection equipment — standard line', s: S }),
      it('ov-c1-1', 5, 3, { type: 'new', title: 'N+1', desc: 'Automated inspection equipment introduction', s: S }),
      it('ov-c1-2', 12, 4, { type: 'new', title: 'N+2', desc: 'Next-gen automated inspection equipment introduction', s: S })
    ]),
    eq('ov-c2', 'Process A-10', 'Equipment. 28', true, [
      it('ov-c2-0', 0, 4, { title: 'N+0', desc: 'Existing inspection equipment — standard line', s: S }),
      it('ov-c2-1', 4, 4, { type: 'modify', title: 'N+2', desc: 'Inspection precision improvement', s: S }),
      it('ov-c2-2', 14, 4, { type: 'modify', title: 'N+3', desc: 'Inspection speed improvement', s: S })
    ]),
    eq('ov-c3', 'Process A-10', 'Equipment. 29', false, [it('ov-c3-0', 2, 4, { type: 'new', title: 'N+1', desc: 'New inspection equipment introduction', s: S })])
  ];

  window.ELMRoadmapOverviewData = { PROCS: PROCS, EQUIPS: EQUIPS };
})();
