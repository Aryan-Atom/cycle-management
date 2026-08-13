/** EDS · components/Chip/Chip.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Chip — filter chip. type="default" is a toggle option (selected via `selected`);
 * type="removable" is a committed condition token removed via the ✕.
 */
function Chip({
  children,
  type = 'default',
  selected = false,
  disabled = false,
  onClick,
  onRemove,
  className = '',
  ...rest
}) {
  const cls = ['chip', `chip-${type}`, selected && 'is-selected', disabled && 'is-disabled', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("button", _extends({
    className: cls,
    disabled: disabled,
    onClick: type === 'default' ? onClick : undefined
  }, rest), children, type === 'removable' && /*#__PURE__*/React.createElement("span", {
    className: "ic-close",
    role: "button",
    "aria-label": "\uC81C\uAC70",
    onClick: e => {
      e.stopPropagation();
      onRemove && onRemove(e);
    }
  }, /*#__PURE__*/React.createElement("svg", {
    className: "i12",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: "#i-cross"
  }))));
}
export { Chip };
