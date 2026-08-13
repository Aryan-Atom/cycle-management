/** EDS · components/Pagination/Pagination.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Pagination — page navigation (controlled). Renders prev/next, numbered pages and ellipses.
 */
function pageList(current, total) {
  if (total <= 7) return Array.from({
    length: total
  }, (_, i) => i + 1);
  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('…');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push('…');
  pages.push(total);
  return pages;
}
function Pagination({
  page = 1,
  total = 1,
  onChange,
  className = '',
  ...rest
}) {
  const go = p => {
    if (p >= 1 && p <= total && p !== page) onChange && onChange(p);
  };
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ['pg-wrap', className].filter(Boolean).join(' ')
  }, rest), /*#__PURE__*/React.createElement("button", {
    className: "pg-btn",
    disabled: page <= 1,
    onClick: () => go(page - 1),
    "aria-label": "\uC774\uC804"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "i16"
  }, /*#__PURE__*/React.createElement("use", {
    href: "#i-chevron-left"
  }))), pageList(page, total).map((p, i) => p === '…' ? /*#__PURE__*/React.createElement("span", {
    key: 'e' + i,
    className: "pg-ellipsis"
  }, "\u2026") : /*#__PURE__*/React.createElement("button", {
    key: p,
    className: ['pg-btn', p === page && 'active'].filter(Boolean).join(' '),
    onClick: () => go(p),
    "aria-current": p === page ? 'page' : undefined
  }, p)), /*#__PURE__*/React.createElement("button", {
    className: "pg-btn",
    disabled: page >= total,
    onClick: () => go(page + 1),
    "aria-label": "\uB2E4\uC74C"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "i16"
  }, /*#__PURE__*/React.createElement("use", {
    href: "#i-chevron-right"
  }))));
}
export { Pagination };
