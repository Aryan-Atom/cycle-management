/* SpecInput — 지표 값 입력(현재/목표). 값 필드에 형식(연산자) 드롭다운을 내장한 EDS Input 조립.
 * 형식은 지표 행당 1개 — 목표 필드에만 트리거(opMode:'trigger')를 두고, 현재 필드는 완전 정적 표시
 * (opMode:'static' — 클릭 불가, 프리픽스는 텍스트일 뿐). 형식 변경은 오직 목표 쪽에서만 발생한다.
 * window.SPEC_TYPES / window.SpecInput / window.formatSpec 로 노출.
 *
 * value 형태: { a: string, b: string }  (a=주값, b=보조값 — 범위 상한/공차)
 * 사용: h(SpecInput, { type, onType, unit, value, onChange, placeholder, opMode })
 */
(function () {
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState, useRef = React.useRef, useEffect = React.useEffect;

  // 형식 정의 — ar: 값 칸 개수(0=텍스트,1=단일,2=두 값) · sym: 기호(트리거·구분자·읽기표기에 항상 동일하게 씀)
  // 메뉴 라벨은 항상 "기호 + 설명" 형태로 통일 — 트리거엔 기호만, 설명은 메뉴에서만 보인다.
  var SPEC_TYPES = [
    { value: 'eq',    sym: '=',  desc: 'Exact', ar: 1 },
    { value: 'gte',   sym: '≥',  desc: 'At least',   ar: 1 },
    { value: 'gt',    sym: '>',  desc: 'Greater than',   ar: 1 },
    { value: 'lte',   sym: '≤',  desc: 'At most',   ar: 1 },
    { value: 'lt',    sym: '<',  desc: 'Less than',   ar: 1 },
    { value: 'range', sym: '~',  desc: 'Range',   ar: 2 },
    { value: 'tol',   sym: '±',  desc: 'Tolerance',   ar: 2 },
    { value: 'text',  sym: 'Aa', desc: 'Text', ar: 0 }
  ];
  SPEC_TYPES.forEach(function (t) { t.label = t.sym + ' ' + t.desc; });
  function typeOf(v) { for (var i = 0; i < SPEC_TYPES.length; i++) if (SPEC_TYPES[i].value === v) return SPEC_TYPES[i]; return SPEC_TYPES[0]; }
  function isNum(v) { return v != null && v !== '' && !isNaN(+v); }
  // 값 검증 — 숫자가 아닌 값 입력 / 범위 역전(최소>최대) 감지. 텍스트 형식은 검증 대상 아님.
  function getSpecError(type, value) {
    var t = typeOf(type); value = value || {};
    if (t.value === 'text') return null;
    var aSet = value.a != null && value.a !== '', bSet = value.b != null && value.b !== '';
    if (aSet && !isNum(value.a)) return 'Only numbers can be entered';
    if (t.ar === 2) {
      if (bSet && !isNum(value.b)) return 'Only numbers can be entered';
      if (t.value === 'range' && aSet && bSet && isNum(value.a) && isNum(value.b) && (+value.a > +value.b)) return 'Minimum is greater than maximum';
    }
    return null;
  }

  function icon(id, cls) { return h('svg', { className: cls || 'i16', 'aria-hidden': true }, h('use', { href: '#i-' + id })); }

  function SpecInput(props) {
    var t = typeOf(props.type);
    var value = props.value || {};
    var unit = props.unit;
    var showUnit = t.value !== 'text' && unit && unit !== '-';

    var s0 = useState(false), open = s0[0], setOpen = s0[1];
    var ref = useRef(null);
    var opMode = props.opMode || 'trigger'; // 'trigger'(캐럿 드롭다운, 형식 변경 가능) | 'static'(정적 텍스트 프리픽스, 클릭 불가)
    var showMenu = opMode === 'trigger';
    useEffect(function () {
      if (!open) return;
      function onDoc(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
      function onKey(e) { if (e.key === 'Escape') setOpen(false); }
      document.addEventListener('mousedown', onDoc);
      document.addEventListener('keydown', onKey);
      return function () { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
    }, [open]);

    function up(k, v) { if (props.onChange) props.onChange(Object.assign({}, value, k === 'a' ? { a: v } : { b: v })); }
    function pickType(tv) { if (props.onType) props.onType(tv); setOpen(false); }

    function num(k, ph) {
      return h('input', {
        key: k, className: 'inp font-label-md', inputMode: 'decimal', value: value[k] || '',
        placeholder: ph, onChange: function (e) { up(k, e.target.value); }
      });
    }

    // 연산자 컨트롤 — opMode 별 표기. static은 완전 비인터랙티브(버튼 아님, 클릭 반응 없음)
    // 트리거·정적 프리픽스 모두 '기호만' 표시 — 두 값 형식(범위·공차)은 본문 구분자가 이미 같은 기호를 보여주므로 중복 생략.
    function opCtl() {
      if (opMode === 'static') {
        if (t.ar === 2) return null;
        return h('span', { className: 'inp-prefix spec-op-static' }, t.sym);
      }
      return h('button', {
        className: 'spec-op-trig', type: 'button',
        'aria-label': 'Select format', onClick: function () { setOpen(!open); }
      }, h('span', null, t.sym), icon('chevron-down', 'i12 spec-op-cv'));
    }
    // 형식 메뉴 (EDS .sd/.si 재사용)
    function opMenu() {
      return h('div', { className: 'sd spec-op-menu' },
        SPEC_TYPES.map(function (o) {
          return h('div', {
            key: o.value, className: ['si', o.value === t.value && 'on'].filter(Boolean).join(' '),
            onClick: function () { pickType(o.value); }
          }, h('span', null, o.label), o.value === t.value ? h('span', { className: 'si-ck' }, icon('check-mark', 'i16')) : null);
        }));
    }

    // 값 영역 — 형식별
    var body;
    if (t.value === 'text') {
      body = [h('input', {
        key: 'txt', className: 'inp font-label-md', value: value.a || '',
        placeholder: props.placeholder || 'Enter value', onChange: function (e) { up('a', e.target.value); }
      })];
    } else if (t.ar === 2) {
      body = [num('a', t.value === 'range' ? 'Min' : 'Base'),
        h('span', { key: 'sep', className: 'spec-sep', 'aria-hidden': 'true' }, t.sym),
        num('b', t.value === 'range' ? 'Max' : 'Tolerance')];
    } else {
      body = [num('a', 'Value')];
    }

    var rangeErr = t.value === 'range' && value.a !== '' && value.a != null && value.b !== '' && value.b != null &&
      !isNaN(+value.a) && !isNaN(+value.b) && (+value.a > +value.b);
    var errMsg = getSpecError(props.type, value);

    return h('div', { className: 'spec-field-outer' },
      h('div', { className: ['spec-field', open && 'is-open'].filter(Boolean).join(' '), ref: ref },
        h('div', { className: ['inp-wrap', 'spec-wrap', errMsg && 'inp-wrap-err'].filter(Boolean).join(' ') },
          opCtl(), body),
        showMenu ? opMenu() : null),
      errMsg ? h('span', { className: 'rm-form-err' }, errMsg) : null);
  }

  // 조회(읽기) 표기 — 형식대로 문자열 렌더. 예) ≥1.0% · 10–20mm · 12.5±0.5mm · 합격
  function formatSpec(type, value, unit) {
    var t = typeOf(type); value = value || {};
    var u = (t.value !== 'text' && unit && unit !== '-') ? unit : '';
    if (t.value === 'text') return value.a || '—';
    if (value.a === '' || value.a == null) return '—';
    if (t.ar === 2) {
      if (value.b === '' || value.b == null) return '—';
      return value.a + ' ' + t.sym + ' ' + value.b + u;
    }
    return (t.sym === '=' ? '' : t.sym) + value.a + u;
  }

  window.SPEC_TYPES = SPEC_TYPES;
  window.SpecInput = SpecInput;
  window.formatSpec = formatSpec;
  window.getSpecError = getSpecError;
})();
