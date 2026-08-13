/* UnitSelect — Select의 2-pane 카테고리 타입.
 * 트리거(.st)는 기본 Select와 동일, 드롭다운만 좌 카테고리 레일 + 우 값 목록.
 * 값은 심볼만 표기. 통합 검색 없음. window.UnitSelect / window.ELM_UNITS 로 노출.
 * 사용: h(UnitSelect, { value, onChange, catalog?, placeholder?, size?, disabled? }) */
(function () {
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState, useRef = React.useRef, useEffect = React.useEffect;

  function ic(id, cls) { return h('svg', { className: cls || 'i16', 'aria-hidden': true }, h('use', { href: '#i-' + id })); }
  function norm(u) { return typeof u === 'string' ? { value: u, label: u } : u; }

  function UnitSelect(props) {
    var value = props.value;
    var onChange = props.onChange;
    var catalog = props.catalog || window.ELM_UNITS || [];
    var placeholder = props.placeholder || 'Unit';
    var size = props.size;
    var disabled = props.disabled;

    var s0 = useState(false), open = s0[0], setOpen = s0[1];
    var s1 = useState(0), activeCat = s1[0], setActiveCat = s1[1];
    var s2 = useState(0), hi = s2[0], setHi = s2[1];
    var ref = useRef(null), valsRef = useRef(null);

    // 현재 선택값의 카테고리/인덱스/라벨 찾기
    var found = null;
    catalog.forEach(function (c, ci) {
      (c.units || []).forEach(function (u, ui) {
        if (norm(u).value === value) found = { ci: ci, ui: ui, label: norm(u).label };
      });
    });

    useEffect(function () {
      if (!open) return;
      function onDoc(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
      document.addEventListener('mousedown', onDoc);
      return function () { document.removeEventListener('mousedown', onDoc); };
    }, [open]);

    // 키보드 하이라이트를 값 pane 안으로 스크롤 (scrollIntoView 미사용)
    useEffect(function () {
      if (!open || !valsRef.current) return;
      var el = valsRef.current.children[hi];
      if (!el) return;
      var top = el.offsetTop, bot = top + el.offsetHeight;
      var vt = valsRef.current.scrollTop, vh = valsRef.current.clientHeight;
      if (top < vt) valsRef.current.scrollTop = top;
      else if (bot > vt + vh) valsRef.current.scrollTop = bot - vh;
    }, [hi, activeCat, open]);

    function openPanel() {
      setActiveCat(found ? found.ci : 0);
      setHi(found ? found.ui : 0);
      setOpen(true);
    }
    function pick(u) { u = norm(u); if (onChange) onChange(u.value); setOpen(false); }
    function selCat(ci) { setActiveCat(ci); setHi(found && found.ci === ci ? found.ui : 0); }

    function onKey(e) {
      if (disabled) return;
      if (!open) {
        if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); openPanel(); }
        return;
      }
      var units = ((catalog[activeCat] || {}).units || []).map(norm);
      if (e.key === 'Escape') { setOpen(false); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); setHi(Math.min(hi + 1, units.length - 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setHi(Math.max(hi - 1, 0)); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); if (activeCat < catalog.length - 1) selCat(activeCat + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); if (activeCat > 0) selCat(activeCat - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (units[hi]) pick(units[hi]); }
    }

    var trigCls = ['st', size === 'sm' && 'st-sm', !found && 'ph', open && 'open', disabled && 'dis'].filter(Boolean).join(' ');
    var wrapCls = ['sw', 'sw-unit', open && 'is-open', props.className].filter(Boolean).join(' ');
    var units = ((catalog[activeCat] || {}).units || []).map(norm);

    return h('div', { className: wrapCls, ref: ref, style: { position: 'relative' }, onKeyDown: onKey },
      h('div', {
        className: trigCls, role: 'button', tabIndex: disabled ? -1 : 0,
        onClick: function () { if (disabled) return; open ? setOpen(false) : openPanel(); }
      }, found ? found.label : placeholder),
      ic('chevron-down', 'sc i16'),
      h('div', { className: 'sd sd-cat' },
        h('div', { className: 'sd-cat-rail' },
          catalog.map(function (c, ci) {
            return h('button', {
              key: ci, type: 'button',
              className: ['sd-cat-item', ci === activeCat && 'active'].filter(Boolean).join(' '),
              // 카테고리 전환은 클릭으로만 (호버 전환 없음 — 눈이 팀기는 문제 방지)
              onClick: function () { selCat(ci); }
            },
              h('span', null, c.category),
              h('span', { className: 'sd-cat-arrow' }, ic('chevron-right', 'i16')));
          })),
        h('div', { className: 'sd-cat-vals', ref: valsRef },
          units.length ? units.map(function (u, ui) {
            var on = u.value === value;
            return h('div', {
              key: u.value,
              className: ['si', on && 'on', ui === hi && 'is-hi'].filter(Boolean).join(' '),
              onMouseEnter: function () { setHi(ui); },
              onClick: function () { pick(u); }
            },
              h('span', null, u.label),
              on ? h('span', { className: 'si-ck' }, ic('check-mark', 'i16')) : null);
          }) : h('div', { className: 'sd-empty' }, 'No units'))));
  }

  window.UnitSelect = UnitSelect;

  // 기본 단위 카탈로그 — 프로토타입 예시. 실제 ELM 단위 목록으로 교체 가능.
  window.ELM_UNITS = [
    { category: '비율', units: ['%', '‰', 'ppm', 'ppb'] },
    { category: '수량', units: ['개', 'EA', '건', '회', '대', '세트', '배치', 'cyc'] },
    { category: '길이', units: ['nm', 'μm', 'mm', 'cm', 'm', 'km', 'in', 'ft'] },
    { category: '면적', units: ['mm²', 'cm²', 'm²', 'km²', 'ha'] },
    { category: '부피', units: ['cc', 'mL', 'L', 'm³', 'gal'] },
    { category: '무게', units: ['mg', 'g', 'kg', 't', 'lb', 'oz'] },
    { category: '온도', units: ['°C', '°F', 'K'] },
    { category: '시간', units: ['ms', 's', 'min', 'h', 'day', 'wk', 'mo', 'yr'] },
    { category: '속도', units: ['mm/s', 'm/s', 'km/h', 'rpm'] },
    { category: '압력', units: ['Pa', 'kPa', 'MPa', 'bar', 'psi', 'atm', 'mmHg'] },
    { category: '전기', units: ['mV', 'V', 'kV', 'mA', 'A', 'W', 'kW', 'kWh', 'Hz', 'Ω'] },
    { category: '힘·토크', units: ['N', 'kN', 'N·m', 'kgf'] },
    { category: '유량', units: ['L/min', 'm³/h'] },
    { category: '데이터', units: ['bit', 'B', 'KB', 'MB', 'GB', 'TB'] }
  ];
})();
