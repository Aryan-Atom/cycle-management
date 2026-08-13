/** EDS · components/DataTable/DataTable.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * DataTable — work-screen table with sorting, row selection, sticky header/columns,
 * row hover actions and an empty state. Controlled or uncontrolled sort & selection.
 *
 * columns: Array<{
 *   key, header, width?, align?: 'num',
 *   sortable?, sticky?: boolean, stickyEdge?: boolean,
 *   mono?, subtle?, subtlest?, className?,
 *   render?: (row, rowIndex) => node   // defaults to row[key]
 * }>
 * rows: any[]   ·   rowKey: (row) => string|number  (defaults to index)
 */
function DTCheck({
  checked,
  indeterminate,
  onChange,
  label
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: ['cb-item', checked && 'checked', indeterminate && 'indeterminate'].filter(Boolean).join(' '),
    style: {
      gap: 0
    },
    role: "checkbox",
    "aria-checked": indeterminate ? 'mixed' : checked,
    "aria-label": label,
    tabIndex: 0,
    onClick: e => {
      e.stopPropagation();
      onChange && onChange(!checked);
    },
    onKeyDown: e => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        onChange && onChange(!checked);
      }
    }
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    style: {
      display: 'none'
    },
    checked: !!checked,
    readOnly: true
  }), /*#__PURE__*/React.createElement("span", {
    className: "cb-mark"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "i12 cb-check",
    viewBox: "0 0 16 16",
    style: {
      color: 'var(--text-inverse)'
    },
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("path", {
    fill: "currentColor",
    d: "m13.959 3.97-7.25 9a.75.75 0 0 1-1.163.007l-3.5-4.25 1.158-.954 2.914 3.539 6.673-8.283z"
  }))));
}
function DataTable({
  columns = [],
  rows = [],
  rowKey,
  sort: sortProp,
  defaultSort,
  onSortChange,
  selectable = false,
  selectedKeys: selProp,
  onSelectionChange,
  rowActions,
  onRowClick,
  emptyTitle = '데이터가 없습니다',
  emptyHint,
  stickyHeader = true,
  className = '',
  ...rest
}) {
  const keyOf = rowKey || ((_, i) => i);
  const [sortState, setSortState] = React.useState(defaultSort || null);
  const sort = sortProp !== undefined ? sortProp : sortState;
  const setSort = s => {
    if (sortProp === undefined) setSortState(s);
    onSortChange && onSortChange(s);
  };
  const [selState, setSelState] = React.useState(() => new Set());
  const selected = selProp !== undefined ? new Set(selProp) : selState;
  const setSelected = next => {
    const arr = [...next];
    if (selProp === undefined) setSelState(next);
    onSelectionChange && onSelectionChange(arr);
  };
  const toggleSort = col => {
    if (!col.sortable) return;
    const dir = sort && sort.key === col.key && sort.dir === 'asc' ? 'desc' : 'asc';
    setSort({
      key: col.key,
      dir
    });
  };
  const allKeys = rows.map((r, i) => keyOf(r, i));
  const allChecked = allKeys.length > 0 && allKeys.every(k => selected.has(k));
  const someChecked = allKeys.some(k => selected.has(k));
  const toggleAll = on => setSelected(on ? new Set(allKeys) : new Set());
  const toggleRow = (k, on) => {
    const n = new Set(selected);
    on ? n.add(k) : n.delete(k);
    setSelected(n);
  };
  const colSpan = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0);
  return /*#__PURE__*/React.createElement("table", _extends({
    className: ['dt', className].filter(Boolean).join(' ')
  }, rest), /*#__PURE__*/React.createElement("thead", {
    style: stickyHeader ? undefined : {
      position: 'static'
    }
  }, /*#__PURE__*/React.createElement("tr", null, selectable && /*#__PURE__*/React.createElement("th", {
    className: "dt-cell-select"
  }, /*#__PURE__*/React.createElement(DTCheck, {
    checked: allChecked,
    indeterminate: !allChecked && someChecked,
    onChange: toggleAll,
    label: "\uC804\uCCB4 \uC120\uD0DD"
  })), columns.map(col => {
    const sorted = sort && sort.key === col.key;
    const thCls = [col.align === 'num' && 'dt-num', col.sticky && 'is-sticky-l', col.stickyEdge && 'is-sticky-edge'].filter(Boolean).join(' ');
    return /*#__PURE__*/React.createElement("th", {
      key: col.key,
      className: thCls || undefined,
      style: col.width ? {
        width: col.width
      } : undefined
    }, col.sortable ? /*#__PURE__*/React.createElement("span", {
      className: ['dt-th-sortable', sorted && 'is-sorted', sorted && sort.dir === 'desc' && 'is-desc'].filter(Boolean).join(' '),
      onClick: () => toggleSort(col),
      role: "button",
      tabIndex: 0,
      onKeyDown: e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleSort(col);
        }
      }
    }, col.header, /*#__PURE__*/React.createElement("svg", {
      className: "dt-th-sort-icon i16",
      "aria-hidden": "true"
    }, /*#__PURE__*/React.createElement("use", {
      href: "#i-chevron-down"
    }))) : col.header);
  }), rowActions && /*#__PURE__*/React.createElement("th", {
    className: "dt-cell-action",
    "aria-label": "\uC561\uC158"
  }))), /*#__PURE__*/React.createElement("tbody", null, rows.length === 0 ? /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: colSpan
  }, /*#__PURE__*/React.createElement("div", {
    className: "dt-empty"
  }, /*#__PURE__*/React.createElement("div", {
    className: "dt-empty-title font-label-md"
  }, emptyTitle), emptyHint && /*#__PURE__*/React.createElement("div", {
    className: "font-body-sm"
  }, emptyHint)))) : rows.map((row, ri) => {
    const k = keyOf(row, ri);
    const isSel = selected.has(k);
    return /*#__PURE__*/React.createElement("tr", {
      key: k,
      className: isSel ? 'is-selected' : '',
      onClick: onRowClick ? () => onRowClick(row, ri) : undefined,
      style: onRowClick ? {
        cursor: 'pointer'
      } : undefined
    }, selectable && /*#__PURE__*/React.createElement("td", {
      className: "dt-cell-select"
    }, /*#__PURE__*/React.createElement(DTCheck, {
      checked: isSel,
      onChange: on => toggleRow(k, on),
      label: "\uD589 \uC120\uD0DD"
    })), columns.map(col => {
      const tdCls = [col.align === 'num' && 'dt-num', col.mono && 'dt-mono', col.subtle && 'dt-subtle', col.subtlest && 'dt-subtlest', col.sticky && 'is-sticky-l', col.stickyEdge && 'is-sticky-edge', col.className].filter(Boolean).join(' ');
      return /*#__PURE__*/React.createElement("td", {
        key: col.key,
        className: tdCls || undefined
      }, col.render ? col.render(row, ri) : row[col.key]);
    }), rowActions && /*#__PURE__*/React.createElement("td", {
      className: "dt-cell-action"
    }, rowActions(row, ri)));
  })));
}
export { DataTable };
