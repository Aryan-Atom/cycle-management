/* DatePicker 키보드 입력 확장 (전역 패치)
   ────────────────────────────────────────────────────────────
   EDS 번들의 DatePicker는 role="button" 트리거라 캘린더 클릭 선택만 됩니다.
   원 설계 의도(클릭→캘린더 + 직접 타이핑)를 살리기 위해, 번들을 재컴파일하지 않고
   앱 레이어에서 DatePicker 를 '실제 <input> + 캘린더' 버전으로 교체합니다.
   ★ 반드시 화면 스크립트(create-screen.js 등)보다 먼저 로드 — 그래야 각 화면이
     E.DatePicker 를 캡처할 때 확장본을 가져갑니다.
   시각 정의(input.dp-input)는 DS components.css 에 있습니다. */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18;
  if (!E || !E.DatePicker || E.DatePicker.__kbd || !window.React) return;

  var Orig = E.DatePicker;
  var Calendar = E.Calendar;
  var React = window.React;
  var h = React.createElement;

  function pad(n) { return String(n).padStart(2, '0'); }
  function fmt(d) {
    if (!d) return '';
    var x = d instanceof Date ? d : new Date(d);
    if (isNaN(x)) return '';
    return x.getFullYear() + '.' + pad(x.getMonth() + 1) + '.' + pad(x.getDate());
  }
  // 'YYYY.MM.DD' / 'YYYY-MM-DD' / 'YYYY/MM/DD' / 'YYYYMMDD' 허용. 무효면 null.
  function parse(str) {
    if (!str) return null;
    var s = String(str).trim();
    var m = s.match(/^(\d{4})\s*[.\-\/]\s*(\d{1,2})\s*[.\-\/]\s*(\d{1,2})$/) || s.match(/^(\d{4})(\d{2})(\d{2})$/);
    if (!m) return null;
    var y = +m[1], mo = +m[2], da = +m[3];
    if (mo < 1 || mo > 12 || da < 1 || da > 31) return null;
    var dt = new Date(y, mo - 1, da);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== da) return null; // 2월30일 등 롤오버 차단
    return dt;
  }
  function toDate(value) {
    if (value instanceof Date) return isNaN(value) ? null : value;
    if (!value) return null;
    var d = parse(value) || new Date(value);
    return isNaN(d) ? null : d;
  }

  function DatePickerKbd(props) {
    var mode = props.mode || 'single';
    if (mode !== 'single') return h(Orig, props); // range 는 원본 유지(범위 타이핑은 별도 과제)

    var value = props.value, onChange = props.onChange;
    var placeholder = props.placeholder || '날짜 선택';
    var disabled = props.disabled, error = props.error, min = props.min, max = props.max;
    var width = props.width, className = props.className || '';
    var fmtFn = props.format || fmt;

    var os = React.useState(false), open = os[0], setOpen = os[1];
    var ts = React.useState(''), text = ts[0], setText = ts[1];
    var fsx = React.useState(false), focused = fsx[0], setFocused = fsx[1];
    var wrapRef = React.useRef(null);
    var inputRef = React.useRef(null);

    var vd = toDate(value);

    // 편집 중이 아닐 때만 외부 value → 입력 텍스트 동기화
    React.useEffect(function () { if (!focused) setText(vd ? fmtFn(vd) : ''); }, [value, focused]);

    React.useEffect(function () {
      if (!open) return;
      function onDoc(e) { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); }
      function onKey(e) { if (e.key === 'Escape') setOpen(false); }
      document.addEventListener('mousedown', onDoc);
      document.addEventListener('keydown', onKey);
      return function () { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
    }, [open]);

    function commit(str) {
      if (String(str).trim() === '') { onChange && onChange(null); return; }
      var d = parse(str);
      if (d) { onChange && onChange(d); setText(fmtFn(d)); }
      else { setText(vd ? fmtFn(vd) : ''); } // 무효 입력 → 마지막 유효값으로 되돌림
    }

    var inputCls = ['dp-input', open && 'open', error && 'err', disabled && 'dis'].filter(Boolean).join(' ');

    return h('div', {
      className: ['dp-wrap', open && 'is-open', className].filter(Boolean).join(' '),
      ref: wrapRef, style: width ? { width: width } : undefined
    },
      h('input', {
        ref: inputRef, type: 'text', className: inputCls, value: text,
        placeholder: placeholder, disabled: disabled, inputMode: 'numeric', autoComplete: 'off',
        'aria-haspopup': 'dialog', 'aria-expanded': open,
        onFocus: function () { setFocused(true); setOpen(true); },
        onClick: function () { setOpen(true); },
        onChange: function (e) { setText(e.target.value); var d = parse(e.target.value); if (d) { onChange && onChange(d); } },
        onBlur: function (e) { setFocused(false); commit(e.target.value); },
        onKeyDown: function (e) {
          if (e.key === 'Enter') { e.preventDefault(); commit(e.target.value); setOpen(false); }
          else if (e.key === 'ArrowDown') { setOpen(true); }
        }
      }),
      h('span', { className: 'dp-icon' }, h('svg', { className: 'i16', 'aria-hidden': 'true' }, h('use', { href: '#i-calendar' }))),
      open && Calendar ? h('div', { className: 'dp-dropdown' },
        h(Calendar, {
          value: vd, mode: 'single', min: min, max: max,
          onChange: function (v) { onChange && onChange(v); setText(v ? fmtFn(v) : ''); setOpen(false); if (inputRef.current) inputRef.current.blur(); }
        })) : null
    );
  }
  DatePickerKbd.__kbd = true;
  E.DatePicker = DatePickerKbd;
})();
