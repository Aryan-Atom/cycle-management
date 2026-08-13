/** EDS · components/Toggle/Toggle.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Toggle — On/Off switch (controlled). Sizes: md (32×18) | sm (26×14).
 * Supports `loading` (thumb becomes spinner) and `disabled`.
 */
const SR = {
  position: 'absolute',
  width: 1,
  height: 1,
  opacity: 0,
  pointerEvents: 'none',
  margin: 0
};
function Toggle({
  on = false,
  size = 'md',
  disabled = false,
  loading = false,
  label,
  onChange,
  className = '',
  ...rest
}) {
  const cls = ['tgl-item', on && 'on', size === 'sm' && 'tgl-sm', disabled && 'is-disabled', loading && 'is-loading', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("label", {
    className: cls
  }, /*#__PURE__*/React.createElement("input", _extends({
    type: "checkbox",
    style: SR,
    checked: on,
    disabled: disabled || loading,
    onChange: e => onChange && onChange(e.target.checked, e)
  }, rest)), /*#__PURE__*/React.createElement("span", {
    className: "tgl-track"
  }, /*#__PURE__*/React.createElement("span", {
    className: "tgl-thumb"
  })), label != null && /*#__PURE__*/React.createElement("span", {
    className: "font-label-md"
  }, label));
}
export { Toggle };
