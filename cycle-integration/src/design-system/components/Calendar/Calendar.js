/** EDS · components/Calendar/Calendar.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Calendar — date grid embedded in DatePicker (single / range).
 * Internally manages the visible month and a day/month/year view switch.
 * value: Date for single mode, { start, end } for range mode (Dates or null).
 * Emits Date (single) or { start, end } (range) via onChange.
 */
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function sameDay(a, b) {
  return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function toDate(v) {
  if (!v) return null;
  return v instanceof Date ? startOfDay(v) : startOfDay(new Date(v));
}
function Calendar({
  value,
  mode = 'single',
  onChange,
  month: monthProp,
  defaultMonth,
  onMonthChange,
  min,
  max,
  className = '',
  ...rest
}) {
  const sel = mode === 'range' ? {
    start: toDate(value && value.start),
    end: toDate(value && value.end)
  } : toDate(value);
  const initial = defaultMonth ? new Date(defaultMonth) : mode === 'range' ? sel.start || new Date() : sel || new Date();
  const [viewState, setViewState] = React.useState(() => new Date(initial.getFullYear(), initial.getMonth(), 1));
  const view = monthProp ? new Date(new Date(monthProp).getFullYear(), new Date(monthProp).getMonth(), 1) : viewState;
  const setView = d => {
    if (!monthProp) setViewState(d);
    onMonthChange && onMonthChange(d);
  };
  const [panel, setPanel] = React.useState('day'); // day | month | year

  const minD = toDate(min),
    maxD = toDate(max);
  const today = startOfDay(new Date());
  const y = view.getFullYear(),
    m = view.getMonth();
  const disabled = d => minD && d < minD || maxD && d > maxD;
  const pick = d => {
    if (disabled(d)) return;
    if (mode === 'range') {
      if (!sel.start || sel.start && sel.end) onChange && onChange({
        start: d,
        end: null
      });else if (d < sel.start) onChange && onChange({
        start: d,
        end: null
      });else onChange && onChange({
        start: sel.start,
        end: d
      });
    } else {
      onChange && onChange(d);
    }
  };
  const inRange = d => mode === 'range' && sel.start && sel.end && d > sel.start && d < sel.end;
  const isSel = d => mode === 'range' ? sameDay(d, sel.start) || sameDay(d, sel.end) : sameDay(d, sel);

  // Build 6×7 grid
  const first = new Date(y, m, 1);
  const startIdx = first.getDay();
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(y, m, 1 - startIdx + i);
    cells.push(d);
  }
  const navMonth = delta => setView(new Date(y, m + delta, 1));
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ['cal', className].filter(Boolean).join(' ')
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: "cal-header"
  }, /*#__PURE__*/React.createElement("button", {
    className: "cal-nav",
    "aria-label": "\uC774\uC804 \uB2EC",
    onClick: () => navMonth(-1)
  }, /*#__PURE__*/React.createElement("svg", {
    className: "i16",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: "#i-chevron-left"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "cal-header-center"
  }, /*#__PURE__*/React.createElement("button", {
    className: "cal-hdr-btn font-label-md",
    onClick: () => setPanel(panel === 'year' ? 'day' : 'year')
  }, y, "\uB144"), /*#__PURE__*/React.createElement("button", {
    className: "cal-hdr-btn font-label-md",
    onClick: () => setPanel(panel === 'month' ? 'day' : 'month')
  }, m + 1, "\uC6D4")), /*#__PURE__*/React.createElement("button", {
    className: "cal-nav",
    "aria-label": "\uB2E4\uC74C \uB2EC",
    onClick: () => navMonth(1)
  }, /*#__PURE__*/React.createElement("svg", {
    className: "i16",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("use", {
    href: "#i-chevron-right"
  })))), panel === 'day' && /*#__PURE__*/React.createElement("div", {
    className: "cal-grid"
  }, WEEKDAYS.map((w, i) => /*#__PURE__*/React.createElement("div", {
    key: w,
    className: ['cal-weekday', i === 0 && 'sun', i === 6 && 'sat'].filter(Boolean).join(' ')
  }, w)), cells.map((d, i) => {
    const other = d.getMonth() !== m;
    const dow = d.getDay();
    const cls = ['cal-day', other && 'other', dow === 0 && 'sun', dow === 6 && 'sat', sameDay(d, today) && 'today', !other && isSel(d) && (mode === 'range' ? sameDay(d, sel.start) ? 'range-start' : 'range-end' : 'selected'), !other && inRange(d) && 'in-range', disabled(d) && 'dis'].filter(Boolean).join(' ');
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      className: cls,
      onClick: () => pick(d),
      role: "button",
      "aria-label": `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`
    }, !other && /*#__PURE__*/React.createElement("span", {
      className: "cal-day-bg"
    }), /*#__PURE__*/React.createElement("span", {
      className: "cal-day-num"
    }, d.getDate()), /*#__PURE__*/React.createElement("span", {
      className: "cal-day-dot"
    }));
  })), panel === 'month' && /*#__PURE__*/React.createElement("div", {
    className: "cal-month-grid"
  }, ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'].map((label, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: ['cal-month-cell', i === m && 'selected-month'].filter(Boolean).join(' '),
    onClick: () => {
      setView(new Date(y, i, 1));
      setPanel('day');
    }
  }, label))), panel === 'year' && /*#__PURE__*/React.createElement("div", {
    className: "cal-year-grid"
  }, Array.from({
    length: 12
  }, (_, i) => y - 5 + i).map(yr => /*#__PURE__*/React.createElement("div", {
    key: yr,
    className: ['cal-year-cell', yr === y && 'selected-year'].filter(Boolean).join(' '),
    onClick: () => {
      setView(new Date(yr, m, 1));
      setPanel('day');
    }
  }, yr))));
}
export { Calendar };
