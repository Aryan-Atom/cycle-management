/** EDS · components/Button/Button.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Button — EDS action button.
 * Variants: primary | secondary | tertiary | ghost | error
 * Sizes: lg | md | sm   (icon-only via `iconOnly`)
 * Icons reference the EDS sprite (assets/eds-icons.svg) — inline it once on the page.
 */
const BTN_VAR = {
  primary: 'bp',
  secondary: 'bs',
  tertiary: 'bt',
  ghost: 'bg',
  error: 'be'
};
function btnIcon(name, size) {
  return /*#__PURE__*/React.createElement("svg", {
    className: `i${size}`,
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: `#i-${name}`
  }));
}
function Button({
  variant = 'primary',
  size = 'md',
  iconLeft,
  iconRight,
  iconOnly,
  loading = false,
  selected = false,
  disabled = false,
  className = '',
  children,
  ...rest
}) {
  const cls = ['btn', `btn-${size}`, BTN_VAR[variant] || 'bp', iconOnly ? 'ico' : '', loading ? 'is-loading' : '', selected ? 'is-selected' : '', className].filter(Boolean).join(' ');
  const isz = size === 'lg' ? 20 : size === 'md' ? 16 : 14;
  return /*#__PURE__*/React.createElement("button", _extends({
    className: cls,
    disabled: disabled
  }, rest), iconOnly ? btnIcon(iconOnly, isz) : /*#__PURE__*/React.createElement(React.Fragment, null, iconLeft && btnIcon(iconLeft, isz), children, iconRight && btnIcon(iconRight, isz)));
}
export { Button };
