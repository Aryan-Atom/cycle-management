/** EDS · components/Tag/Tag.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Tag — hashtag-style inline label (user-generated). Optional `prefix` (e.g. "#") and removable ✕.
 */
function Tag({
  children,
  prefix,
  onRemove,
  disabled = false,
  className = '',
  ...rest
}) {
  const cls = ['tag', disabled && 'is-disabled', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls
  }, rest), prefix && /*#__PURE__*/React.createElement("span", {
    className: "tag-prefix"
  }, prefix), children, onRemove && /*#__PURE__*/React.createElement("button", {
    className: "ic-close",
    onClick: onRemove,
    "aria-label": "\uC81C\uAC70",
    disabled: disabled
  }, /*#__PURE__*/React.createElement("svg", {
    className: "i12",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: "#i-cross"
  }))));
}
export { Tag };
