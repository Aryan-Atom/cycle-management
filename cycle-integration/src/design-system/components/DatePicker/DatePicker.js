/** EDS · components/DatePicker/DatePicker.jsx */
import React from 'react';
import { Calendar } from '../Calendar/Calendar.js';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * DatePicker — Input-style trigger that opens a Calendar dropdown. Controlled via `value`.
 * Shares the Input state system (placeholder / open / error / disabled).
 * Behavior: click / Enter / Space toggles the calendar, outside-click + Escape close,
 * single mode closes on pick. Renders the embedded Calendar grid in a .dp-dropdown.
 */

function pad(n) {
  return String(n).padStart(2, '0');
}
function fmtDate(d) {
  if (!d) return '';
  const x = d instanceof Date ? d : new Date(d);
  if (isNaN(x)) return '';
  return `${x.getFullYear()}.${pad(x.getMonth() + 1)}.${pad(x.getDate())}`;
}
function DatePicker({
  value,
  onChange,
  mode = 'single',
  placeholder = '날짜 선택',
  error = false,
  disabled = false,
  min,
  max,
  format,
  width,
  className = '',
  ...rest
}) {
  const [open, setOpen] = React.useState(false);
  const wrapRef = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const onDoc = e => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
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
  const fmt = format || fmtDate;
  let display = '';
  if (mode === 'range') {
    const s = value && value.start,
      e = value && value.end;
    if (s || e) display = `${fmt(s) || '…'} ~ ${fmt(e) || '…'}`;
  } else {
    display = fmt(value);
  }
  const hasValue = !!display;
  const inputCls = ['dp-input', !hasValue && 'ph', open && 'open', error && 'err', disabled && 'dis'].filter(Boolean).join(' ');
  const toggle = () => {
    if (!disabled) setOpen(o => !o);
  };
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ['dp-wrap', open && 'is-open', className].filter(Boolean).join(' '),
    ref: wrapRef,
    style: width ? {
      width
    } : undefined
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: inputCls,
    role: "button",
    tabIndex: disabled ? -1 : 0,
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    "aria-disabled": disabled || undefined,
    onClick: toggle,
    onKeyDown: e => {
      if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
        e.preventDefault();
        toggle();
      }
    }
  }, hasValue ? display : placeholder), /*#__PURE__*/React.createElement("span", {
    className: "dp-icon"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "i16",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: "#i-calendar"
  }))), open && /*#__PURE__*/React.createElement("div", {
    className: "dp-dropdown"
  }, /*#__PURE__*/React.createElement(Calendar, {
    value: value,
    mode: mode,
    min: min,
    max: max,
    onChange: v => {
      onChange && onChange(v);
      if (mode === 'single') setOpen(false);else if (v && v.start && v.end) setOpen(false);
    }
  })));
}
export { DatePicker };
