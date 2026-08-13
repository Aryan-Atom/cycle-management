/** EDS · components/SectionMessage/SectionMessage.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * SectionMessage — persistent inline notice for a section.
 * variant: info | success | warning | danger | neutral.
 */
const SM_ICON = {
  info: 'status-information',
  success: 'status-success',
  warning: 'status-warning',
  danger: 'status-error',
  neutral: 'status-information'
};
function SectionMessage({
  variant = 'info',
  title,
  children,
  actions,
  className = '',
  ...rest
}) {
  const cls = ['sec-msg', `sec-msg-${variant}`, className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("div", _extends({
    className: cls
  }, rest), /*#__PURE__*/React.createElement("svg", {
    className: "sec-msg-icon",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: `#i-${SM_ICON[variant]}`
  })), /*#__PURE__*/React.createElement("div", {
    className: "sec-msg-body"
  }, title && /*#__PURE__*/React.createElement("div", {
    className: "sec-msg-title font-body-md"
  }, title), children && /*#__PURE__*/React.createElement("div", {
    className: "sec-msg-desc font-body-md"
  }, children), actions && /*#__PURE__*/React.createElement("div", {
    className: "sec-msg-actions"
  }, actions)));
}
export { SectionMessage };
