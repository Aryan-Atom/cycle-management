/** EDS · components/Icon/Icon.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Icon — renders a single EDS icon from the sprite via <use>.
 * The sprite (assets/eds-icons.svg) must be present in the document
 * (inline it once near the top of the page, or load it).
 */
function Icon({
  name,
  size = 16,
  className = '',
  style,
  ...rest
}) {
  const cls = `i${size}` + (className ? ' ' + className : '');
  return /*#__PURE__*/React.createElement("svg", _extends({
    className: cls,
    style: style,
    "aria-hidden": "true"
  }, rest), /*#__PURE__*/React.createElement("use", {
    href: `#i-${name}`
  }));
}
export { Icon };
