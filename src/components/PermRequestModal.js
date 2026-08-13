/* 권한 신청 모달 (공용) — 컨텍스트(공정·Product empty state) 진입 전용.
   설계(기획안 반영):
    · 신청 단위 = '역할'이 아니라 공정의 '권한'(조회·쓰기·보안). 역할은 간사가 차수 개설 시 부여.
    · 공정별로 조회/쓰기/보안을 교차로 신청 가능 → Process × 권한 매트릭스.
    · 제품은 상단 Select로 전환 가능. 선택은 제품별로 유지되어 여러 제품을 한 번에 신청.
    · 사유 = 필수(대외비 — 간사가 납득할 사유가 있어야 함).
    · 승인자 = 그 Product 간사 1인(부재 시 사내 결재 대리승인).
   재사용: window.ELMPermRequest.RequestModal / clerkOf. 비주얼: perm-request.scoped.css('.prq-modal' 스코프). */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var Modal = E.Modal, Button = E.Button, Textarea = E.Textarea, Checkbox = E.Checkbox, Select = E.Select, Chip = E.Chip, Badge = E.Badge;
  var h = React.createElement;
  var useState = React.useState;
  var C = window.ELMCycles || {};
  var SEP = '\u0001';

  function ic(name, sz) { return h('svg', { className: 'i' + (sz || 16), 'aria-hidden': 'true' }, h('use', { href: '#i-' + name })); }
  function procsFor(product) { return (C.procsFor ? C.procsFor(product) : []); }
  var PRODUCTS = (C.PRODUCTS ? C.PRODUCTS.slice() : ['Product A', 'Product B', 'Product C']);
  // Product 간사(승인자) — cycles-data BASE의 clerk(데모: 전부 이간사). 부재 시 ME/기본값.
  function clerkOf(product) {
    try {
      var base = C.BASE || [];
      for (var i = 0; i < base.length; i++) if (base[i].product === product && base[i].clerk) return base[i].clerk;
    } catch (e) {}
    return C.ME || 'Lee Ganza';
  }

  var PERMS = [{ v: 'View' }, { v: 'Write' }, { v: 'Security' }];
  function shortProc(p) { return p.replace('Process ', ''); }

  /* props:
     · open, onClose
     · product (필수), proc (진입 Process — 있으면 조회 기본 선택)
     · onSubmit({ grants:[{product,proc,perm}], count, reason }) — 완료 처리는 호출측이 담당 */
  function RequestModal(props) {
    var pd = useState(props.product), product = pd[0], setProduct = pd[1];
    var sc = useState({}), cells = sc[0], setCells = sc[1];   // key: product SEP proc SEP perm → true
    var sr = useState(''), reason = sr[0], setReason = sr[1];
    var se = useState(false), tried = se[0], setTried = se[1];

    React.useEffect(function () {
      if (!props.open) return;
      var init = {};
      if (props.proc) init[props.product + SEP + props.proc + SEP + 'View'] = true;
      setProduct(props.product); setCells(init); setReason(''); setTried(false);
    }, [props.open, props.product, props.proc]);

    var allProcs = procsFor(product);
    // 보유중 권한(비활성 처리) — props.held 우선, 없으면 전역 ELMMyGrants.
    var heldList = props.held || window.ELMMyGrants || [];
    var heldSet = {}; heldList.forEach(function (g) { heldSet[g.product + SEP + g.proc + SEP + g.perm] = 1; });
    function isHeld(pr, pm) { return !!heldSet[product + SEP + pr + SEP + pm]; }
    function key(pr, pm, prod) { return (prod || product) + SEP + pr + SEP + pm; }
    function on(pr, pm) { return !!cells[key(pr, pm)]; }
    function toggle(pr, pm) { if (isHeld(pr, pm)) return; var k = key(pr, pm); var n = Object.assign({}, cells); if (n[k]) delete n[k]; else n[k] = true; setCells(n); }
    function rowAny(pr) { return PERMS.some(function (p) { return on(pr, p.v); }); }
    function colState(pm) { var c = 0; allProcs.forEach(function (pr) { if (isHeld(pr, pm) || on(pr, pm)) c++; }); return { all: c === allProcs.length && c > 0, some: c > 0 && c < allProcs.length }; }
    function toggleCol(pm) { var st = colState(pm); var n = Object.assign({}, cells); allProcs.forEach(function (pr) { if (isHeld(pr, pm)) return; var k = key(pr, pm); if (st.all) delete n[k]; else n[k] = true; }); setCells(n); }
    function removeCell(k) { var n = Object.assign({}, cells); delete n[k]; setCells(n); }

    var count = Object.keys(cells).length;
    // 신청 Process 수(제품+Process 고유)
    var procSet = {}; Object.keys(cells).forEach(function (k) { var a = k.split(SEP); procSet[a[0] + SEP + a[1]] = 1; });
    var procCount = Object.keys(procSet).length;
    // 선택 칩(Product → Process → 권한 순, 안정 정렬)
    var chips = [];
    PRODUCTS.forEach(function (prod) {
      procsFor(prod).forEach(function (pr) {
        PERMS.forEach(function (p) { var k = key(pr, p.v, prod); if (cells[k]) chips.push({ k: k, label: shortProc(pr) + ' ' + p.v }); });
      });
    });
    var hasReason = reason.trim().length > 0;
    var valid = count > 0 && hasReason;
    var approver = clerkOf(product);
    var approverDept = (C.deptOf ? C.deptOf(approver) : '—');

    function submit() {
      setTried(true);
      if (!valid) { if (!hasReason) { var ta = document.querySelector('.prq-modal .prq-reason textarea'); if (ta) ta.focus(); } return; }
      var grants = Object.keys(cells).map(function (k) { var a = k.split(SEP); return { product: a[0], proc: a[1], perm: a[2] }; });
      if (props.onSubmit) props.onSubmit({ grants: grants, count: count, reason: reason.trim() });
    }

    // ── 매트릭스 ──
    var matrixHead = h('div', { className: 'prq-mx__head' },
      h('div', { className: 'prq-mx__proc-h' }, 'Process',
        h('span', { className: 'prq-mx__count' }, h('b', null, allProcs.filter(rowAny).length), ' / ' + allProcs.length)),
      PERMS.map(function (p) {
        var st = colState(p.v);
        return h('div', { className: 'prq-mx__perm-h', key: p.v },
          h(Checkbox, { inline: true, checked: st.all, indeterminate: st.some, onChange: function () { toggleCol(p.v); },
            label: h('span', { className: 'prq-mx__perm-nm' }, p.v) }));
      }));

    var matrixBody = h('div', { className: 'prq-mx__body' },
      allProcs.map(function (pr) {
        var isEntry = product === props.product && pr === props.proc, active = rowAny(pr);
        return h('div', { className: 'prq-mx__row' + (active ? ' is-active' : ''), key: pr },
          h('div', { className: 'prq-mx__proc' },
            h('span', { className: 'prq-mx__proc-nm' }, pr),
            isEntry ? h('span', { className: 'prq-tag' }, 'Entry') : null),
          PERMS.map(function (p) {
            var held = isHeld(pr, p.v);
            return h('div', { className: 'prq-mx__cell' + (held ? ' is-held' : ''), key: p.v, title: held ? 'Already held permission' : undefined },
              h(Checkbox, { inline: true, checked: held || on(pr, p.v), disabled: held, onChange: function () { toggle(pr, p.v); }, 'aria-label': pr + ' ' + p.v + (held ? ' (already held)' : '') }));
          }));
      }));

    var targetField = h('div', { className: 'prq-field' },
      h('div', { className: 'prq-field__head' },
        h('label', { className: 'prq-fl' }, 'Processes & permissions to request', h('span', { className: 'prq-req' }, '*')),
        h('div', { className: 'prq-prodsel' },
          h('span', { className: 'prq-prodsel__lb' }, 'Product'),
          h('div', { className: 'prq-prodsel__f' },
            h(Select, { value: product, options: PRODUCTS, onChange: function (v) { setProduct(v); } })))),
      h('div', { className: 'prq-mx' + (tried && count === 0 ? ' is-error' : '') }, matrixHead, matrixBody),
      tried && count === 0
        ? h('div', { className: 'prq-err' }, ic('status-error', 12), 'Select at least one permission per process.')
        : h('span', { className: 'prq-hint' }, 'View: read-only · Write: author/edit · Security: confidential access. Checking a column header applies that permission to all processes.'));

    // ── 요약(선택 칩) ──
    var summary = h('div', { className: 'prq-summary' + (count ? ' is-ready' : '') },
      h('span', { className: 'prq-summary__hd' }, ic(count ? 'status-success' : 'status-information', 16),
        count ? h('b', null, procCount + ' processes · ' + count) : h('span', { className: 'prq-summary__ph' }, 'No permissions selected')),
      count ? h('span', { className: 'prq-summary__sep', 'aria-hidden': 'true' }) : null,
      count ? h('div', { className: 'prq-summary__chips' },
        chips.map(function (c) { return h(Chip, { key: c.k, type: 'removable', onRemove: function () { removeCell(c.k); } }, c.label); })) : null);

    // ── 신청 사유 ──
    var reasonField = h('div', { className: 'prq-field prq-reason' },
      h('label', { className: 'prq-fl' }, 'Reason for request', h('span', { className: 'prq-req' }, '*')),
      h(Textarea, { value: reason, onChange: function (v) { setReason(v); }, rows: 3, error: tried && !hasReason,
        placeholder: 'e.g. I need write access to Process A-4 to support Product A cycle 3 core-tech authoring.' }),
      tried && !hasReason
        ? h('div', { className: 'prq-err' }, ic('status-error', 12), 'Enter a reason for the request.')
        : h('span', { className: 'prq-hint' }, 'A reason the coordinator can accept is required to protect confidential data.'));

    var footerBtns = h('div', { className: 'prq-foot-btns' },
      h(Button, { variant: 'ghost', size: 'md', onClick: props.onClose }, 'Cancel'),
      h(Button, { variant: 'secondary', size: 'md', onClick: submit }, 'Request'));

    var footerLeft = h('div', { className: 'prq-approver' },
      h('span', { className: 'prq-approver__lb' }, 'Approver'),
      h('span', { className: 'prq-approver__name' }, approver +  ' Pro'),
      h('span', { className: 'prq-approver__div', 'aria-hidden': 'true' }, '/'),
      h('span', { className: 'prq-approver__dept' }, approverDept),
      h(Badge, { tone: 'neutral' }, product + ' Coordinator'));

    return h(Modal, { open: props.open, onClose: props.onClose, size: 'md', title: 'Request Permission', className: 'prq-modal',
      footerLeft: footerLeft, footer: footerBtns },
      h('div', { className: 'prq-form' },
        h('p', { className: 'prq-lead' }, 'Request view, write, or security permissions for the selected processes from the coordinator.'),
        summary, targetField, reasonField));
  }

  window.ELMPermRequest = { RequestModal: RequestModal, clerkOf: clerkOf, PERMS: PERMS };
})();
