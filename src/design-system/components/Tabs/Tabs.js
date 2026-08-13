/** EDS · components/Tabs/Tabs.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Tabs — line tabs for section switching (controlled). Pass `tabs` as [{value,label,disabled?}].
 * Note: EDS tabs do not carry count badges.
 */
function Tabs({
  tabs = [],
  value,
  onChange,
  className = '',
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ['tab-line', className].filter(Boolean).join(' '),
    role: "tablist"
  }, rest), tabs.map(t => /*#__PURE__*/React.createElement("button", {
    key: t.value,
    className: ['tab-line-item', t.value === value && 'active', t.disabled && 'disabled'].filter(Boolean).join(' '),
    role: "tab",
    "aria-selected": t.value === value,
    disabled: t.disabled,
    onClick: () => onChange && onChange(t.value)
  }, t.label)));
}
export { Tabs };
