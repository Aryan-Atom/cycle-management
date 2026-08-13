/** EDS · components/Tooltip/Tooltip.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Tooltip — hover/focus helper text. position: top | bottom | left | right.
 * Wraps its trigger `children`.
 */
function Tooltip({
  label,
  position = 'top',
  children,
  className = '',
  ...rest
}) {
  return /*#__PURE__*/React.createElement("span", _extends({
    className: ['tooltip-wrap', className].filter(Boolean).join(' ')
  }, rest), children, /*#__PURE__*/React.createElement("span", {
    className: `tooltip-box ${position}`,
    role: "tooltip"
  }, label));
}
export { Tooltip };
