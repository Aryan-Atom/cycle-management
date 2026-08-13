/** EDS · components/Comment/Comment.jsx */
import React from 'react';
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Comment — discussion thread primitives.
 *   <CommentComposer>  page-top compose box (.cmt-input-area) with char count
 *   <CommentList>      container (.cmt-list)
 *   <Comment>          one comment (.cmt-item) — avatar(.cmt-avt-col, 하단 스레드선 포함), author, time, text, actions(답글/수정/삭제 = ghost sm 버튼); `reply` indents
 *
 * Primary export is Comment; CommentList / CommentComposer are exposed alongside it.
 */
function initials(name) {
  return (name || '').trim().charAt(0) || '?';
}
function Comment({
  author,
  time,
  avatar,
  avatarTone = 'brand',
  reply = false,
  depth,
  onReply,
  onEdit,
  onDelete,
  actions,
  children,
  className = '',
  threadDown = false,
  threadIn,
  ...rest
}) {
  const d = depth != null ? depth : (reply ? 1 : 0);
  const stdActions = actions || [onReply && {
    label: '답글',
    onClick: onReply
  }, onEdit && {
    label: '수정',
    onClick: onEdit
  }, onDelete && {
    label: '삭제',
    danger: true,
    onClick: onDelete
  }].filter(Boolean);
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ['cmt-item', d > 0 && 'reply', threadDown && 'has-thread-down', className].filter(Boolean).join(' '),
    style: d > 0 ? { '--cmt-indent': d } : undefined
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: ['cmt-avt-col', threadIn && 'thread-in-' + threadIn].filter(Boolean).join(' ')
  }, /*#__PURE__*/React.createElement("div", {
    className: 'avt'
  }, avatar || initials(author))), /*#__PURE__*/React.createElement("div", {
    className: "cmt-body"
  }, /*#__PURE__*/React.createElement("div", {
    className: "cmt-meta"
  }, /*#__PURE__*/React.createElement("span", {
    className: "cmt-name font-label-md"
  }, author), time && /*#__PURE__*/React.createElement("span", {
    className: "cmt-time font-label-sm"
  }, time)), /*#__PURE__*/React.createElement("div", {
    className: "cmt-text font-body-md"
  }, children), stdActions.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "cmt-actions"
  }, stdActions.map((a, i) => /*#__PURE__*/React.createElement("button", {
    key: i,
    className: ['btn', 'btn-sm', 'bg', 'font-label-sm', a.danger && 'cmt-action-danger'].filter(Boolean).join(' '),
    onClick: a.onClick
  }, a.label)))));
}
function CommentList({
  children,
  className = '',
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ['cmt-list', className].filter(Boolean).join(' ')
  }, rest), children);
}
function CommentComposer({
  value,
  onChange,
  onSubmit,
  onCancel,
  maxLength = 500,
  placeholder = '댓글을 입력하세요…',
  submitLabel = '등록',
  cancelLabel = '취소',
  disabled = false,
  className = '',
  ...rest
}) {
  const [inner, setInner] = React.useState('');
  const [err, setErr] = React.useState(false);
  const controlled = value !== undefined;
  const val = controlled ? value : inner;
  const setVal = v => {
    if (err) setErr(false);
    if (!controlled) setInner(v);
    onChange && onChange(v);
  };
  return /*#__PURE__*/React.createElement("div", _extends({
    className: ['cmt-input-area', className].filter(Boolean).join(' ')
  }, rest), /*#__PURE__*/React.createElement("div", {
    className: "ta-wrap"
  }, /*#__PURE__*/React.createElement("textarea", {
    className: ['ta', err && 'err'].filter(Boolean).join(' '),
    placeholder: placeholder,
    maxLength: maxLength,
    rows: 3,
    value: val,
    disabled: disabled,
    onChange: e => setVal(e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "ta-foot"
  }, /*#__PURE__*/React.createElement("span", {
    className: "fh font-label-sm" + (err ? ' er' : '')
  }, err ? "댓글 내용을 입력하세요." : ''), /*#__PURE__*/React.createElement("span", {
    className: ['ta-count font-label-sm', val.length >= maxLength && 'over'].filter(Boolean).join(' ')
  }, val.length, " / ", maxLength)), /*#__PURE__*/React.createElement("div", {
    className: "cmt-compose-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-md bg font-label-md",
    onClick: () => {
      if (!controlled) setInner('');
      setErr(false);
      onCancel && onCancel();
    }
  }, cancelLabel), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-md bs font-label-md",
    disabled: disabled,
    onClick: () => {
      if (val.trim().length === 0) { setErr(true); return; }
      if (onSubmit) onSubmit(val);
      if (!controlled) setInner('');
      setErr(false);
    }
  }, submitLabel))
  );
}
export { Comment, CommentList, CommentComposer };
