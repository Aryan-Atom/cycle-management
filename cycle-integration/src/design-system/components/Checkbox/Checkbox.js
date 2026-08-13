/** EDS · components/Checkbox/Checkbox.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Checkbox — controlled. States: checked / indeterminate / error / disabled.
 * Sizes: md (16px) | sm (14px). Use `inline` to vertically center with a single-line label.
 */
function Checkbox({
  checked = false,
  indeterminate = false,
  disabled = false,
  error = false,
  size = 'md',
  inline = false,
  label,
  onChange,
  className = '',
  ...rest
}) {
  const cls = ['cb-item', checked && 'checked', !checked && indeterminate && 'indeterminate', disabled && 'is-disabled', error && 'error', size === 'sm' && 'cb-sm', inline && 'cb-inline', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("label", {
    className: cls
  }, /*#__PURE__*/React.createElement("input", _extends({
    type: "checkbox",
    checked: checked,
    disabled: disabled,
    onChange: e => onChange && onChange(e.target.checked, e)
  }, rest)), /*#__PURE__*/React.createElement("span", {
    className: "cb-mark"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "i12 cb-check",
    viewBox: "0 0 16 16",
    style: {
      color: 'var(--text-inverse)'
    }
  }, /*#__PURE__*/React.createElement("path", {
    fill: "currentColor",
    d: "m13.959 3.97-7.25 9a.75.75 0 0 1-1.163.007l-3.5-4.25 1.158-.954 2.914 3.539 6.673-8.283z"
  })), /*#__PURE__*/React.createElement("svg", {
    className: "i12 cb-indeterminate",
    viewBox: "0 0 16 16",
    style: {
      color: 'var(--text-inverse)'
    }
  }, /*#__PURE__*/React.createElement("path", {
    fill: "currentColor",
    d: "M3 7.25h10v1.5H3z"
  }))), label != null && /*#__PURE__*/React.createElement("span", {
    className: "font-label-md"
  }, label));
}
export { Checkbox };
