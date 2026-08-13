/** EDS · components/Radio/Radio.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Radio — controlled single choice. States: checked / error / disabled.
 * Sizes: md (16px) | sm (14px). Group with a shared `name`.
 */
function Radio({
  checked = false,
  disabled = false,
  error = false,
  size = 'md',
  inline = false,
  label,
  name,
  value,
  onChange,
  className = '',
  ...rest
}) {
  const cls = ['radio-item', checked && 'checked', disabled && 'is-disabled', error && 'error', size === 'sm' && 'cb-sm', inline && 'cb-inline', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("label", {
    className: cls
  }, /*#__PURE__*/React.createElement("input", _extends({
    type: "radio",
    name: name,
    value: value,
    checked: checked,
    disabled: disabled,
    onChange: e => onChange && onChange(value, e)
  }, rest)), /*#__PURE__*/React.createElement("span", {
    className: "radio-mark"
  }), label != null && /*#__PURE__*/React.createElement("span", {
    className: "font-label-md"
  }, label));
}
export { Radio };
