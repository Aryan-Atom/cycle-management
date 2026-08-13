/** EDS · components/GNB/GNB.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * GNB — top-level app navigation: a 72px dark rail (the app's only dark surface).
 * Logo, primary destination icons, bottom utilities (notification/help) and an account avatar.
 *
 * items:     Array<{ key, icon, label, disabled? }>
 * utilities: Array<{ key, icon, dot?, disabled?, label? }>
 */
function GNB({
  logo,
  items = [],
  activeKey,
  onSelect,
  utilities = [],
  activeUtility,
  onUtility,
  avatar,
  onAvatar,
  className = '',
  ...rest
}) {
  return /*#__PURE__*/React.createElement("nav", _extends({
    className: ['gnb-rail', className].filter(Boolean).join(' ')
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: "gnb-rail-logo"
  }, logo || /*#__PURE__*/React.createElement("div", {
    className: "gnb-logo-mark"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2L2 7l10 5 10-5-10-5z"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M2 17l10 5 10-5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M2 12l10 5 10-5"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "gnb-rail-items"
  }, items.map(it => /*#__PURE__*/React.createElement("button", {
    key: it.key,
    className: ['gnb-rail-item', it.key === activeKey && 'active'].filter(Boolean).join(' '),
    disabled: it.disabled,
    "aria-current": it.key === activeKey ? 'page' : undefined,
    onClick: () => onSelect && onSelect(it.key)
  }, /*#__PURE__*/React.createElement("svg", {
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: `#i-${it.icon}`
  })), /*#__PURE__*/React.createElement("span", {
    className: "gnb-rail-label font-label-xs"
  }, it.label)))), /*#__PURE__*/React.createElement("div", {
    className: "gnb-rail-bottom"
  }, utilities.map(u => /*#__PURE__*/React.createElement("button", {
    key: u.key,
    className: ['gnb-rail-util', u.dot && 'gnb-noti-dot', u.key === activeUtility && 'active'].filter(Boolean).join(' '),
    disabled: u.disabled,
    "aria-label": u.label,
    onClick: () => onUtility && onUtility(u.key)
  }, /*#__PURE__*/React.createElement("svg", {
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: `#i-${u.icon}`
  })))), avatar !== undefined && /*#__PURE__*/React.createElement("div", {
    className: "gnb-rail-avatar avt",
    role: onAvatar ? 'button' : undefined,
    tabIndex: onAvatar ? 0 : undefined,
    onClick: onAvatar,
    onKeyDown: onAvatar ? e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onAvatar();
      }
    } : undefined
  }, avatar)));
}
export { GNB };
