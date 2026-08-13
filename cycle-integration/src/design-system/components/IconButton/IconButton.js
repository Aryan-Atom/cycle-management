/** EDS · components/IconButton/IconButton.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * IconButton — square icon-only button. Same variants/sizes as Button.
 * For a subtle inline ✕ dismiss control inside chips/tags, prefer the dedicated close pattern.
 */
const IB_VAR = {
  primary: 'bp',
  secondary: 'bs',
  tertiary: 'bt',
  ghost: 'bg',
  error: 'be'
};
function IconButton({
  icon,
  variant = 'ghost',
  size = 'md',
  selected = false,
  disabled = false,
  label,
  className = '',
  ...rest
}) {
  const cls = ['btn', 'ico', `btn-${size}`, IB_VAR[variant] || 'bg', selected && 'is-selected', className].filter(Boolean).join(' ');
  const isz = size === 'lg' ? 20 : size === 'md' ? 16 : 14;
  return /*#__PURE__*/React.createElement("button", _extends({
    className: cls,
    disabled: disabled,
    "aria-label": label,
    title: label
  }, rest), /*#__PURE__*/React.createElement("svg", {
    className: `i${isz}`,
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: `#i-${icon}`
  })));
}
export { IconButton };
