/** EDS · components/SideSheet/SideSheet.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * SideSheet — right slide-in panel for contextual detail / edit (keeps list context).
 * Controlled via `open`. Slides in/out with the EDS transform transition and a
 * .ss-overlay backdrop; Escape + backdrop click close. Stays mounted through the
 * exit transition. Renders fixed to the viewport's right edge.
 */
function SideSheet({
  open,
  onClose,
  title,
  footer,
  width = 320,
  children,
  closeOnOverlay = true,
  closeOnEsc = true,
  className = '',
  ...rest
}) {
  const [mounted, setMounted] = React.useState(open);
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    if (open) {
      setMounted(true);
      const t = setTimeout(() => setShown(true), 20);
      return () => clearTimeout(t);
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), 260);
    return () => clearTimeout(t);
  }, [open]);
  React.useEffect(() => {
    if (!open) return;
    const onKey = e => {
      if (e.key === 'Escape' && closeOnEsc) onClose && onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, closeOnEsc, onClose]);
  if (!mounted) return null;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: ['ss-overlay', shown && 'is-open'].filter(Boolean).join(' '),
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 'var(--z-overlay)'
    },
    onClick: () => closeOnOverlay && onClose && onClose()
  }), /*#__PURE__*/React.createElement("div", _extends({
    className: ['ss-panel', shown && 'is-open', className].filter(Boolean).join(' '),
    role: "dialog",
    "aria-modal": "true",
    "aria-label": typeof title === 'string' ? title : undefined,
    style: {
      position: 'fixed',
      top: 0,
      right: 0,
      bottom: 0,
      height: 'auto',
      width,
      zIndex: 'var(--z-overlay)'
    }
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: "ss-header"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ss-title font-heading-sm"
  }, title), onClose && /*#__PURE__*/React.createElement("button", {
    className: "ss-close",
    "aria-label": "\uB2EB\uAE30",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("svg", {
    className: "i20",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: "#i-cross"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "ss-body"
  }, children), footer && /*#__PURE__*/React.createElement("div", {
    className: "ss-footer"
  }, footer)));
}
export { SideSheet };
