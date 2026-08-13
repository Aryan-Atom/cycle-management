/** EDS · components/Modal/Modal.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Modal — centered dialog over a backdrop (controlled via `open`).
 * Sizes sm/md/lg/xl. Optional header icon (danger/warning/success).
 * Behavior: Escape + backdrop click to close, focus trap, focus restore, body scroll-lock.
 * Renders inline with a position:fixed overlay (no portal dependency).
 */
function Modal({
  open,
  onClose,
  size = 'md',
  title,
  icon,
  iconTone = 'danger',
  footer,
  footerLeft,
  children,
  closeOnOverlay = true,
  closeOnEsc = true,
  className = '',
  ...rest
}) {
  const panelRef = React.useRef(null);
  const lastFocus = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const panel = panelRef.current;
    const SEL = 'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
    const first = panel && panel.querySelector('[autofocus]') || panel && panel.querySelector(SEL);
    (first || panel).focus();
    const onKey = e => {
      if (e.key === 'Escape' && closeOnEsc) {
        onClose && onClose();
        return;
      }
      if (e.key === 'Tab' && panel) {
        const nodes = [...panel.querySelectorAll(SEL)].filter(n => n.offsetParent !== null);
        if (!nodes.length) return;
        const a = nodes[0],
          z = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          z.focus();
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      if (lastFocus.current && lastFocus.current.focus) lastFocus.current.focus();
    };
  }, [open, closeOnEsc, onClose]);
  if (!open) return null;
  const hasFooter = footer || footerLeft;
  return /*#__PURE__*/React.createElement("div", {
    className: "modal-overlay",
    onMouseDown: e => {
      if (closeOnOverlay && e.target === e.currentTarget) onClose && onClose();
    }
  }, /*#__PURE__*/React.createElement("div", _extends({
    className: ['modal', size, className].filter(Boolean).join(' '),
    role: "dialog",
    "aria-modal": "true",
    "aria-label": typeof title === 'string' ? title : undefined,
    tabIndex: -1,
    ref: panelRef
  }, rest), (title || onClose) && /*#__PURE__*/React.createElement("div", {
    className: "modal-header"
  }, /*#__PURE__*/React.createElement("span", {
    className: "modal-title font-heading-sm"
  }, title), onClose && /*#__PURE__*/React.createElement("button", {
    className: "ic-btn",
    "aria-label": "\uB2EB\uAE30",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("svg", {
    className: "i16",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: "#i-cross"
  })))), /*#__PURE__*/React.createElement("div", {
    className: ['modal-body', !hasFooter && 'no-footer'].filter(Boolean).join(' ')
  }, icon && /*#__PURE__*/React.createElement("div", {
    className: `modal-icon ${iconTone}`
  }, /*#__PURE__*/React.createElement("svg", {
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: `#i-${icon}`
  }))), children), hasFooter && /*#__PURE__*/React.createElement("div", {
    className: ['modal-footer', footerLeft && 'has-left'].filter(Boolean).join(' ')
  }, footerLeft && /*#__PURE__*/React.createElement("div", {
    className: "modal-footer-left"
  }, footerLeft), footer && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-4)'
    }
  }, footer))));
}
export { Modal };
