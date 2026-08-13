/** EDS · components/Breadcrumb/Breadcrumb.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Breadcrumb — page path. Pass `items` as [{label, href?}].
 * Items without href render as non-clickable category nodes; the last item is the current page.
 */
function Breadcrumb({
  items = [],
  className = '',
  ...rest
}) {
  return /*#__PURE__*/React.createElement("nav", _extends({
    className: ['bc', className].filter(Boolean).join(' '),
    "aria-label": "breadcrumb"
  }, rest), items.map((it, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, /*#__PURE__*/React.createElement("span", {
    className: "bc-item"
  }, it.href ? /*#__PURE__*/React.createElement("a", {
    href: it.href
  }, it.label) : it.label), i < items.length - 1 && /*#__PURE__*/React.createElement("span", {
    className: "bc-sep"
  }, "/"))));
}
export { Breadcrumb };
