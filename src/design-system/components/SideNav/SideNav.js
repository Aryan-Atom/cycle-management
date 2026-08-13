/** EDS · components/SideNav/SideNav.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * SideNav — 230px secondary navigation beside the GNB rail. Grouped into sections
 * with optional uppercase labels; the active item gets a pale-brand background and a
 * right-aligned count Badge.
 *
 * sections: Array<{
 *   label?: string,
 *   items: Array<{ key, icon?, label, count?, countTone? }>
 * }>
 */
function SideNav({
  sections = [],
  activeKey,
  onSelect,
  className = '',
  ...rest
}) {
  return /*#__PURE__*/React.createElement("aside", _extends({
    className: ['snav', className].filter(Boolean).join(' ')
  }, rest), sections.map((sec, si) => /*#__PURE__*/React.createElement("div", {
    className: "snav-section",
    key: si
  }, sec.label && /*#__PURE__*/React.createElement("span", {
    className: "snav-label"
  }, sec.label), sec.items.map(it => {
    const active = it.key === activeKey;
    return /*#__PURE__*/React.createElement("button", {
      key: it.key,
      className: ['snav-item', active && 'active'].filter(Boolean).join(' '),
      "aria-current": active ? 'page' : undefined,
      onClick: () => onSelect && onSelect(it.key)
    }, it.icon && /*#__PURE__*/React.createElement("svg", {
      className: "i16",
      "aria-hidden": "true"
    }, /*#__PURE__*/React.createElement("use", {
      href: `#i-${it.icon}`
    })), /*#__PURE__*/React.createElement("span", null, it.label), it.count !== undefined && it.count !== null && /*#__PURE__*/React.createElement("span", {
      className: `bdg bdg-default ${it.countTone || (active ? 'primary' : 'neutral')} font-label-sm`
    }, it.count));
  }))));
}
export { SideNav };
