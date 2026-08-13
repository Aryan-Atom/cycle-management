/** EDS · components/Menu/Menu.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Menu — dropdown / context action list anchored to a trigger.
 * Uncontrolled by default; pass `open`/`onOpenChange` to control.
 * Behavior: click trigger to toggle, outside-click + Escape to close,
 * ArrowUp/Down/Home/End to move, Enter/Space to select (roving focus).
 *
 * items: Array<{
 *   label, icon?, shortcut?, desc?, danger?, active?, disabled?, submenu?, onSelect?,
 *   separator?: true, groupLabel?: string
 * }>
 */
function Menu({
  trigger,
  items = [],
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  align = 'start',
  width,
  menuStyle,
  className = '',
  ...rest
}) {
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp !== undefined ? openProp : openState;
  const setOpen = v => {
    if (openProp === undefined) setOpenState(v);
    onOpenChange && onOpenChange(v);
  };
  const wrapRef = React.useRef(null);
  const itemRefs = React.useRef([]);
  const [active, setActive] = React.useState(-1);
  const enabledIdx = items.map((it, i) => ({
    it,
    i
  })).filter(({
    it
  }) => !it.separator && it.groupLabel === undefined && !it.disabled).map(({
    i
  }) => i);
  React.useEffect(() => {
    if (!open) return;
    const onDoc = e => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = e => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  React.useEffect(() => {
    if (!open) setActive(-1);
  }, [open]);
  React.useEffect(() => {
    if (open && active >= 0 && itemRefs.current[active]) itemRefs.current[active].focus();
  }, [active, open]);
  const move = dir => {
    if (!enabledIdx.length) return;
    const pos = enabledIdx.indexOf(active);
    const next = pos === -1 ? dir > 0 ? enabledIdx[0] : enabledIdx[enabledIdx.length - 1] : enabledIdx[(pos + dir + enabledIdx.length) % enabledIdx.length];
    setActive(next);
  };
  const onMenuKey = e => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      move(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActive(enabledIdx[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActive(enabledIdx[enabledIdx.length - 1]);
    }
  };
  const select = it => {
    if (it.disabled) return;
    it.onSelect && it.onSelect();
    if (!it.submenu) setOpen(false);
  };
  return /*#__PURE__*/React.createElement("span", _extends({
    className: ['eds-menu-wrap', className].filter(Boolean).join(' '),
    ref: wrapRef,
    style: {
      position: 'relative',
      display: 'inline-flex'
    }
  }, rest), /*#__PURE__*/React.createElement("span", {
    onClick: () => setOpen(!open),
    style: {
      display: 'inline-flex'
    }
  }, trigger), open && /*#__PURE__*/React.createElement("div", {
    className: "menu",
    role: "menu",
    onKeyDown: onMenuKey,
    style: {
      position: 'absolute',
      top: 'calc(100% + 4px)',
      [align === 'end' ? 'right' : 'left']: 0,
      zIndex: 'var(--z-overlay)',
      width,
      ...menuStyle
    }
  }, items.map((it, i) => {
    if (it.separator) return /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "menu-sep",
      role: "separator"
    });
    if (it.groupLabel !== undefined) return /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "menu-label"
    }, it.groupLabel);
    const cls = ['menu-item', it.active && 'active', it.danger && 'danger', it.desc && 'has-desc', it.submenu && 'menu-item-submenu'].filter(Boolean).join(' ');
    return /*#__PURE__*/React.createElement("button", {
      key: i,
      ref: el => {
        itemRefs.current[i] = el;
      },
      className: cls,
      role: "menuitem",
      disabled: it.disabled,
      tabIndex: -1,
      onMouseEnter: () => !it.disabled && setActive(i),
      onClick: () => select(it)
    }, it.icon && /*#__PURE__*/React.createElement("svg", {
      className: "menu-item-icon i16",
      "aria-hidden": "true"
    }, /*#__PURE__*/React.createElement("use", {
      href: `#i-${it.icon}`
    })), it.desc ? /*#__PURE__*/React.createElement("span", null, it.label, /*#__PURE__*/React.createElement("span", {
      className: "menu-item-desc"
    }, it.desc)) : it.label, it.shortcut && /*#__PURE__*/React.createElement("span", {
      className: "menu-item-shortcut"
    }, it.shortcut));
  })));
}
export { Menu };
