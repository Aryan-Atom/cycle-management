/** EDS · components/NumericBadge/NumericBadge.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * NumericBadge — count-only badge. variation="inline" (next to menus/tabs) or "overlay"
 * (top-right of a relatively-positioned parent). Numbers cap at "99+".
 */
function NumericBadge({
  count = 0,
  variation = 'inline',
  max = 99,
  className = '',
  ...rest
}) {
  const cls = ['nbdg', variation, 'font-label-xs', className].filter(Boolean).join(' ');
  const text = count > max ? `${max}+` : String(count);
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls
  }, rest), text);
}
export { NumericBadge };
