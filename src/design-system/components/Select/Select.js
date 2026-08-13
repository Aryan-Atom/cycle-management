/** EDS · components/Select/Select.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Select — trigger + dropdown (controlled). Pass `options` as [{value,label}] or strings.
 * States: error / disabled / readOnly. Closes on outside click and Escape.
 */
function Select({
  value,
  onChange,
  options = [],
  placeholder = '선택하세요',
  size = 'md',
  error = false,
  disabled = false,
  readOnly = false,
  className = '',
  ...rest
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  const opts = options.map(o => typeof o === 'string' ? {
    value: o,
    label: o
  } : o);
  const current = opts.find(o => o.value === value);
  React.useEffect(() => {
    if (!open) return;
    const onDoc = e => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = e => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  const locked = disabled || readOnly;
  const triggerCls = ['st', size === 'sm' && 'st-sm', !current && 'ph', open && 'open', error && 'err', disabled && 'dis', readOnly && 'ro'].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ['sw', open && 'is-open', className].filter(Boolean).join(' '),
    ref: ref,
    style: {
      position: 'relative'
    }
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: triggerCls,
    onClick: () => !locked && setOpen(o => !o),
    role: "button",
    tabIndex: locked ? -1 : 0
  }, current ? current.label : placeholder), /*#__PURE__*/React.createElement("svg", {
    className: `sc i${size === 'sm' ? 12 : 16}`,
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: "#i-chevron-down"
  })), /*#__PURE__*/React.createElement("div", {
    className: "sd"
  }, opts.map(o => /*#__PURE__*/React.createElement("div", {
    key: o.value,
    className: ['si', o.value === value && 'on', o.disabled && 'dis'].filter(Boolean).join(' '),
    onClick: () => {
      if (o.disabled) return;
      onChange && onChange(o.value);
      setOpen(false);
    }
  }, /*#__PURE__*/React.createElement("span", null, o.label), o.value === value && /*#__PURE__*/React.createElement("span", {
    className: "si-ck"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "i16"
  }, /*#__PURE__*/React.createElement("use", {
    href: "#i-check-mark"
  })))))));
}
export { Select };
