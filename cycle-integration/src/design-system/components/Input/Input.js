/** EDS · components/Input/Input.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Input — text field with optional leading icon, prefix and suffix slots.
 * States: error / readOnly / disabled. Height md (32px).
 */
function Input({
  value,
  onChange,
  placeholder,
  icon,
  prefix,
  suffix,
  error = false,
  readOnly = false,
  disabled = false,
  className = '',
  wrapStyle,
  ...rest
}) {
  const cls = ['inp-wrap', error && 'inp-wrap-err', readOnly && 'inp-wrap-ro', disabled && 'inp-wrap-dis', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("div", {
    className: cls,
    style: wrapStyle
  }, icon && /*#__PURE__*/React.createElement("svg", {
    className: "i16",
    style: {
      color: 'var(--text-gray-subtlest)'
    },
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: `#i-${icon}`
  })), prefix && /*#__PURE__*/React.createElement("span", {
    className: "font-label-md",
    style: {
      color: 'var(--text-gray-subtlest)'
    }
  }, prefix), /*#__PURE__*/React.createElement("input", _extends({
    className: "inp font-label-md",
    value: value,
    placeholder: placeholder,
    readOnly: readOnly,
    disabled: disabled,
    onChange: e => onChange && onChange(e.target.value, e)
  }, rest)), suffix && /*#__PURE__*/React.createElement("span", {
    className: "font-label-md",
    style: {
      color: 'var(--text-gray-subtlest)'
    }
  }, suffix));
}
export { Input };
