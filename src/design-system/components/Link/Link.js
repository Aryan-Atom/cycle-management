/** EDS · components/Link/Link.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Link — brand-blue text link sharing the EDS link state system.
 * variant: standalone (own size, lg/md/sm) | inline (inherits surrounding text).
 * Standalone supports leading/trailing sprite icons; inline supports a trailing icon.
 */
function Link({
  href,
  variant = 'standalone',
  size = 'md',
  iconLeft,
  iconRight,
  visited = false,
  disabled = false,
  external = false,
  className = '',
  children,
  ...rest
}) {
  const base = variant === 'inline' ? ['lk', 'lk-in'] : ['lk', 'lk-sa', `lk-sa-${size}`];
  const cls = [...base, disabled && 'is-disabled', className].filter(Boolean).join(' ');
  const style = visited ? {
    color: 'var(--text-visited)'
  } : undefined;
  const linkProps = disabled ? {
    'aria-disabled': true
  } : {
    href,
    ...(external ? {
      target: '_blank',
      rel: 'noopener noreferrer'
    } : {})
  };
  return /*#__PURE__*/React.createElement("a", _extends({
    className: cls,
    style: style
  }, linkProps, rest), iconLeft && variant !== 'inline' && /*#__PURE__*/React.createElement("svg", {
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: `#i-${iconLeft}`
  })), children, iconRight && /*#__PURE__*/React.createElement("svg", {
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: `#i-${iconRight}`
  })));
}
export { Link };
