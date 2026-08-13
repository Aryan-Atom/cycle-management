/** EDS · components/StaticTable/StaticTable.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * StaticTable — read-only table for specs / reports / exports (no interaction).
 * Gray header + bottom rule, horizontal body rules (toggle with `noRule`).
 *
 * columns: Array<{ key, header, width?, align?: 'num', mono?, subtle?, subtlest?, className?, render?(row, i) }>
 */
function StaticTable({
  columns = [],
  rows = [],
  rowKey,
  noRule = false,
  className = '',
  ...rest
}) {
  const keyOf = rowKey || ((_, i) => i);
  return /*#__PURE__*/React.createElement("table", _extends({
    className: ['tbl', noRule && 'tbl-no-rule', className].filter(Boolean).join(' ')
  }, rest), /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, columns.map(col => /*#__PURE__*/React.createElement("th", {
    key: col.key,
    className: col.align === 'num' ? 'tbl-num' : undefined,
    style: col.width ? {
      width: col.width
    } : undefined
  }, col.header)))), /*#__PURE__*/React.createElement("tbody", null, rows.map((row, ri) => {
    const k = keyOf(row, ri);
    return /*#__PURE__*/React.createElement("tr", {
      key: k
    }, columns.map(col => {
      const cls = [col.align === 'num' && 'tbl-num', col.mono && 'tbl-mono', col.subtle && 'tbl-subtle', col.subtlest && 'tbl-subtlest', col.className].filter(Boolean).join(' ');
      return /*#__PURE__*/React.createElement("td", {
        key: col.key,
        className: cls || undefined
      }, col.render ? col.render(row, ri) : row[col.key]);
    }));
  })));
}
export { StaticTable };
