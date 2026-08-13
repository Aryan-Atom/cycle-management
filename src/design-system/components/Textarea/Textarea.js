/** EDS · components/Textarea/Textarea.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Textarea — multiline input. States: error / readOnly / disabled.
 */
function Textarea({
  value,
  onChange,
  placeholder,
  rows = 3,
  error = false,
  readOnly = false,
  disabled = false,
  className = '',
  ...rest
}) {
  const cls = ['ta', error && 'ta-err', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("textarea", _extends({
    className: cls,
    rows: rows,
    value: value,
    placeholder: placeholder,
    readOnly: readOnly,
    disabled: disabled,
    onChange: e => onChange && onChange(e.target.value, e)
  }, rest));
}
export { Textarea };
