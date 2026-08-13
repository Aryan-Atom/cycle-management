/** EDS · components/Badge/Badge.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Badge — static info chip. variant="default" is a solid fill (classification/count);
 * variant="ghost" is a colored dot + text (status). Tone: neutral|primary|success|warning|danger.
 */
function Badge({
  children,
  variant = 'default',
  tone = 'neutral',
  className = '',
  ...rest
}) {
  const cls = ['bdg', `bdg-${variant}`, tone, 'font-label-sm', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("span", _extends({
    className: cls
  }, rest), children);
}
export { Badge };
