/* Equipment 로드맵 — 사이드시트 (상세 읽기 / 편집). EDS SideSheet + 폼 프리미티브로 조립.
   · kind: 'tech'(요소기술) | 'equip'(설비)  ·  mode: 'view'(읽기) | 'edit'(편집)
   · 본문 보조 레이아웃은 roadmap.scoped.css(.rms-*) — 저크롬 스펙시트 레이아웃(정의형 레코드).
     EDS 컴포넌트(.ss·.btn 등) 외형은 덮어쓰지 않고, 시트 내부 '배치'만 담당.
   · 폭 운영: 기본 넓게(min 680) + 헤더 '넓게 보기' 토글로 확장(min 1040). 데이터 밀도가 높아 좁은 320이 아닌 와이드가 기본.
   · 아이템 인터랙션(어디서 어떤 시트를 여는지)은 추후 연결 — 여기선 화면 데모 컨트롤로만 노출. */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var SideSheet = E.SideSheet, Button = E.Button, Badge = E.Badge, Input = E.Input,
      Select = E.Select, Radio = E.Radio, Checkbox = E.Checkbox, Textarea = E.Textarea,
      DatePicker = E.DatePicker, Tooltip = E.Tooltip, Tabs = E.Tabs, IconButton = E.IconButton,
      Comment = E.Comment, CommentList = E.CommentList, CommentComposer = E.CommentComposer, Menu = E.Menu;
  var UnitSelect = window.UnitSelect, SpecInput = window.SpecInput;
  var h = React.createElement;
  var useState = React.useState;

  function ic(name, sz) { return h('svg', { className: 'i' + (sz || 16), 'aria-hidden': 'true' }, h('use', { href: '#i-' + name })); }

  // 변경유형 → pill 뱃지 톤(간트 아이템 박스 색상과 동일 매핑: 신규=success · 수정=warning · 제외=danger)
  var TYPE_BADGE = { 'new': ['success', 'New'], 'modify': ['warning', 'Modified'], 'delete': ['danger', 'Excluded'] };
  // 작성 상태 → pill 뱃지 톤(간트 상태 텍스트와 동일: 작성중=중립 · 등록=브랜드)
  var STATUS_BADGE = { 'draft': ['neutral', 'Draft', 'edit'], 'reg': ['primary', 'Registered', 'check-circle'] };

  // 시트 헤더 — 컨텍스트(eyebrow+제목) + 우측 보조 액션(이력·폭 토글). EDS .ss-header에 얹혀 스크롤과 무관하게 고정.
  // 시트 헤더 — 2행 위계: 제목(1차) / [구분 뱃지] + 메타(2차). 우측은 EDS IconButton(ghost·sm).
  //   변경 이력은 탭으로 이동했으므로 헤더에서 제거 — 새 창으로 열기만 남긴다.
  function sheetHeader(titleText, badgeLabel, meta, showOpen) {
    return h('span', { className: 'rms-head' },
      h('span', { className: 'rms-head__txt' },
        h('span', { className: 'rms-head__title font-heading-sm' }, titleText),
        (badgeLabel || meta) ? h('span', { className: 'rms-head__meta' },
          badgeLabel ? h(Badge, { variant: 'default', tone: 'neutral' }, badgeLabel) : null,
          meta ? h('span', { className: 'rms-head__metatxt font-label-sm' }, meta.ver + '  ·  ' + meta.author) : null) : null),
      showOpen ? h('span', { className: 'rms-head-acts' },
        h(Tooltip, { label: 'Open in new window', position: 'bottom' }, h(IconButton, { icon: 'link-external', variant: 'ghost', size: 'sm', label: 'Open in new window' }))) : null);
  }

  // ── 레이아웃 프리미티브 (모두 저크롬: 외곽 박스 없음) ──
  function Sec(title, body) { return h('div', { className: 'ss-section' }, h('h3', { className: 'ss-section__title' }, title), body); }

  // 속성 리스트(라벨/값) — EDS 공용 .ss-proplist(components.css): 라벨 subtle · 값 base+emphasis.
  function plist(rows) {
    return h('div', { className: 'ss-proplist' },
      rows.map(function (r, i) {
        return h('div', { className: 'ss-proplist__f', key: i },
          h('span', { className: 'ss-proplist__k font-label-sm' }, r[0]),
          h('span', { className: 'ss-proplist__v font-label-md is-emphasis' }, r[1]));
      }));
  }

  // 다중 값(예: 기대 효과) — 값 자리에 Badge 묶음(# 없는 중립 라벨)
  function tags(arr) {
    return h('span', { className: 'rms-tags' },
      arr.map(function (t, i) { return h(Badge, { key: i, variant: 'default', tone: 'neutral' }, t); }));
  }

  // 개발 목표 — 지표·현재·목표 3열 표(단위 포함, 목표만 브랜드 강조).
  function goals(rows) {
    function gv(v, unit) { return (unit && unit !== '-') ? v + unit : v; }
    return h('div', { className: 'ss-proplist' },
      rows.map(function (g, i) {
        return h('div', { className: 'ss-proplist__f', key: i },
          h('span', { className: 'ss-proplist__k font-label-sm' }, g[1]),
          h('span', { className: 'ss-proplist__v font-label-md' }, gv(g[4], g[2]) + '  →  ', h('span', { className: 'is-emphasis rms-goal__tgt' }, gv(g[3], g[2]))));
      }));
  }

  // 번호 스텝 (계획 일정)
  function steps(plan) {
    return h('div', { className: 'rms-steps' },
      plan.map(function (p, i) {
        return h('div', { className: 'rms-step', key: i },
          h('span', { className: 'rms-step__when' },
            h('span', { className: 'rms-step__n font-label-sm is-emphasis' }, p[0]),
            h('span', { className: 'rms-step__d font-label-md is-emphasis' }, p[1])),
          h('span', { className: 'rms-step__t font-label-md' }, p[2]));
      }));
  }

  function prose(d) {
    return h('div', { className: 'rms-prose' },
      d.prose.map(function (p, i) { return h('p', { className: 'font-body-md', key: i }, p); }),
      d.bullets && d.bullets.length ? h('ul', null, d.bullets.map(function (b, i) { return h('li', { className: 'font-body-md', key: i }, b); })) : null);
  }

  // 변경 이력 (공용 .hist 컴포넌트) — 최신이 위. 시각 → 핵심 내용(작성자+버전) → 액션(보기·복원).
  function history(rows) {
    if (!rows || !rows.length) return h('div', { className: 'hist-empty font-body-sm' }, 'No recorded version history.');
    return h('div', { className: 'hist' },
      rows.map(function (r, i) {
        return h('div', { className: 'hist-row', key: i },
          h('span', { className: 'hist-dot' + (i === 0 ? ' is-success' : '') }),
          h('div', { className: 'hist-body' },
            h('p', { className: 'hist-when font-label-sm', title: r.at }, r.at),
            h('p', { className: 'hist-head font-body-md' }, h('b', null, r.author), ' updated to version ', h('b', null, r.ver)),
            h('div', { className: 'hist-acts' },
              h(Button, { variant: 'ghost', size: 'sm' }, 'View'),
              i > 0 ? h(Button, { variant: 'ghost', size: 'sm' }, 'Restore') : null)));
      }));
  }

  // 연관 아이템 — 그룹(MTS 지표 → Equipment → 요소 기술 순) → 행. item 그룹은 아이템 박스와 동일 형식(설비명·N+n / 타이틀+유형·상태 뱃지 / 지표),
  // MTS 지표 그룹은 단순 이름+메타 행. 클릭 시 해당 시트로 이동(추후 연결).
  var REL_ORDER = { mts: 0, item: 1 };
  function related(groups, viewKind) {
    if (!groups || !groups.length) return h('div', { className: 'rms-empty font-body-md' }, 'No related items.');
    var sorted = groups.slice().sort(function (a, b) { return (REL_ORDER[a.kind] || 0) - (REL_ORDER[b.kind] || 0); });
    return h('div', { className: 'rms-rel' },
      sorted.map(function (g, gi) {
        return h('div', { className: 'rms-rel__grp', key: gi },
          h('div', { className: 'rms-rel__glab' },
            h('span', { className: 'font-label-sm is-emphasis' }, g.group),
            h('span', { className: 'rms-rel__count font-label-xs is-emphasis' }, g.items.length)),
          h('div', { className: 'rms-rel__items' },
            g.items.map(function (it, ii) {
              if (g.kind === 'item') {
                return h('button', { className: 'rms-rel__item', key: ii, type: 'button' },
                  h('span', { className: 'rms-rel__txt' },
                    h('span', { className: 'rms-rel__row' },
                      h('span', { className: 'rms-rel__name font-label-md is-emphasis' }, it.n + ' · ' + it.title),
                      viewKind === 'equip' ? null : h('span', { className: 'rms-rel__eyebrow font-label-md' }, it.equip)),
                    it.metric ? h('span', { className: 'rms-rel__meta font-label-sm' }, it.metric) : null),
                  h('svg', { className: 'rms-rel__arw', 'aria-hidden': 'true' }, h('use', { href: '#i-chevron-right' })));
              }
              return h('button', { className: 'rms-rel__item', key: ii, type: 'button' },
                h('span', { className: 'rms-rel__row' },
                  h('span', { className: 'rms-rel__name font-label-md is-emphasis' }, it[1]),
                  h('span', { className: 'rms-rel__eyebrow font-label-md' }, it[0])),
                h('svg', { className: 'rms-rel__arw', 'aria-hidden': 'true' }, h('use', { href: '#i-chevron-right' })));
            })));
      }));
  }

  // ── 읽기 본문 ── (탭별 콘텐츠). 기본 정보 / 변경 이력 / 연관 아이템
  function ViewBody(props) {
    var d = props.data, kind = props.kind, tab = props.tab;
    if (tab === 'history') return history(d.history);
    if (tab === 'changes') return changes(d.changes);
    if (tab === 'related') return related(d.related, kind);
    // 연결 설비/요소기술은 '연관 아이템' 탭이 담당 — 여기서는 중복 제거. Equipment 'Equipment 타입'은 고유 속성이므로 유지.
    var extra = (kind === 'equip' && d.relation) ? d.relation : [];
    // 개요 — '기대 효과' 등 쉼표 다중 값은 Badge 묶음으로
    var overview = d.overview || [];
    return h('div', { className: 'rms-doc' },
      // 메타 — 버전·작성자·업데이트를 회색 바에 1줄로. 항목 사이 구분선, 작성자는 길면 말줄임.
      h('div', { className: 'rms-meta' },
        h('div', { className: 'rms-meta__item' },
          h('span', { className: 'rms-meta__k font-label-sm' }, 'Author'),
          h('span', { className: 'rms-meta__v font-label-md' }, d.author)),
        d.at ? h('div', { className: 'rms-meta__item' },
          h('span', { className: 'rms-meta__k font-label-sm' }, 'Updated'),
          h('span', { className: 'rms-meta__v font-label-md' }, d.at)) : null),
      // 개발 정보 — 분류/제품/Process (설비는 Equipment 타입 추가)
      // 개발 정보 — 분류/제품/Process (설비는 Equipment 타입 추가)
      Sec('Development info',
        plist([['Category', d.cat], ['Product', d.info.biz], ['Process', d.info.proc]].concat(extra))),
      // 개요
      Sec('Overview', plist(overview)),
      // 개발 목표 — 카드형 진행 표시
      Sec('Development goals', goals(d.goals)),
      // 계획 일정
      Sec('Schedule', steps(d.plan)),
      // 기술 개요
      Sec('Technical overview', prose(d)));
  }

  // 코멘트 드로어 — 시트 좌측에 붙는 보조 패널. CommentList + CommentComposer.
  // 현재 로그인 사용자(프로토타입 고정값) — 본인 코멘트에만 수정/삭제 노출.
  var CMT_CURRENT_USER = '담당자 A';
  function CommentDrawer(props) {
    var initial = React.useMemo(function () {
      return (props.comments || []).map(function (c, i) {
        return {
          id: 'c' + i, author: c.author, time: c.time, text: c.text, mine: c.author === CMT_CURRENT_USER,
          replies: (c.replies || []).map(function (r, j) {
            return { id: 'c' + i + '-' + j, author: r.author, time: r.time, text: r.text, mine: r.author === CMT_CURRENT_USER, depth: r.depth || 1 };
          })
        };
      });
    }, [props.comments]);
    var itemsState = React.useState(initial), items = itemsState[0], setItems = itemsState[1];
    // replyTarget = { parentId, depth } — depth는 새로 달릴 답글의 들여쓰기 단계(1=댓글에 대한 답글, 2=답글에 대한 답글, 그 이상은 2로 고정).
    var replyState = React.useState(null), replyTarget = replyState[0], setReplyTarget = replyState[1];
    var editState = React.useState(null), editingId = editState[0], setEditingId = editState[1];
    var editTextState = React.useState(''), editText = editTextState[0], setEditText = editTextState[1];
    var total = items.reduce(function (n, c) { return n + 1 + c.replies.length; }, 0);

    function addReply(parentId, depth, text) {
      if (!text.trim()) return;
      setItems(function (list) {
        return list.map(function (c) {
          if (c.id !== parentId) return c;
          return Object.assign({}, c, { replies: c.replies.concat([{ id: parentId + '-r' + c.replies.length, author: CMT_CURRENT_USER, time: '방금', text: text, mine: true, depth: depth }]) });
        });
      });
      setReplyTarget(null);
    }
    function startEdit(id, text) { setEditingId(id); setEditText(text); }
    function saveEdit(id, text) {
      if (!text.trim()) return;
      setItems(function (list) {
        return list.map(function (c) {
          if (c.id === id) return Object.assign({}, c, { text: text });
          return Object.assign({}, c, { replies: c.replies.map(function (r) { return r.id === id ? Object.assign({}, r, { text: text }) : r; }) });
        });
      });
      setEditingId(null);
    }
    function remove(id) {
      setItems(function (list) {
        return list.filter(function (c) { return c.id !== id; })
          .map(function (c) { return Object.assign({}, c, { replies: c.replies.filter(function (r) { return r.id !== id; }) }); });
      });
    }

    function renderComment(c, depth, parentId, threadDown, threadIn) {
      var nextDepth = Math.min(depth + 1, 2);
      if (editingId === c.id) {
        return h(Comment, { key: c.id, author: c.author, time: c.time, depth: depth, actions: [], threadDown: threadDown, threadIn: threadIn },
          h(CommentComposer, {
            value: editText, onChange: setEditText, submitLabel: 'Save', cancelLabel: 'Cancel',
            onSubmit: function (v) { saveEdit(c.id, v); }, onCancel: function () { setEditingId(null); }
          }));
      }
      var actions = [];
      if (depth < 2) actions.push({ label: 'Reply', onClick: function () {
        var isOpenHere = replyTarget && replyTarget.parentId === parentId && replyTarget.depth === nextDepth;
        setReplyTarget(isOpenHere ? null : { parentId: parentId, depth: nextDepth });
      } });
      if (c.mine) actions.push({ label: 'Edit', onClick: function () { startEdit(c.id, c.text); } });
      if (c.mine) actions.push({ label: 'Delete', danger: true, onClick: function () { remove(c.id); } });
      return h(Comment, { key: c.id, author: c.author, time: c.time, depth: depth, actions: actions, threadDown: threadDown, threadIn: threadIn }, c.text);
    }

    return h('div', { className: 'rms-cmt', role: 'complementary', 'aria-label': 'Comments' },
      h('div', { className: 'rms-cmt__head' },
        h('span', { className: 'rms-cmt__title' }, 'Comments'),
        total ? h('span', { className: 'rms-cmt__n' }, total) : null,
        h(Tooltip, { label: 'Close', position: 'bottom', style: { marginLeft: 'auto' } },
          h(IconButton, { icon: 'cross', variant: 'ghost', size: 'sm', label: 'Close comments', onClick: props.onClose }))),
      h('div', { className: 'rms-cmt__body' },
        items.length
          ? h(CommentList, null, items.map(function (c) {
              var replyOpen = !!(replyTarget && replyTarget.parentId === c.id);
              var n = c.replies.length;
              var lastDepth = 0;
              var rendered = c.replies.map(function (r, k) {
                var threadIn = r.depth > lastDepth ? 'curve' : 'straight';
                lastDepth = r.depth;
                return renderComment(r, r.depth, c.id, k < n - 1 || replyOpen, threadIn);
              });
              var composerThreadIn = replyOpen ? (replyTarget.depth > lastDepth ? 'curve' : 'straight') : null;
              return h(React.Fragment, { key: c.id },
                renderComment(c, 0, c.id, n > 0 || replyOpen, undefined),
                rendered,
                replyOpen
                  ? h('div', { className: 'cmt-item reply', style: { '--cmt-indent': replyTarget.depth } },
                      h('div', { className: 'cmt-avt-col thread-in-' + composerThreadIn }, h('div', { className: 'avt' }, CMT_CURRENT_USER.charAt(0))),
                      h('div', { className: 'cmt-body' },
                        h(CommentComposer, {
                          placeholder: 'Enter a reply…', submitLabel: 'Post', cancelLabel: 'Cancel',
                          onSubmit: function (v) { addReply(c.id, replyTarget.depth, v); }, onCancel: function () { setReplyTarget(null); }
                        })))
                  : null);
            }))
          : h('div', { className: 'rms-empty' }, 'No comments yet. Be the first to comment.')),
      h('div', { className: 'rms-cmt__foot' },
        h(CommentComposer, {
          placeholder: 'Enter a comment…', submitLabel: 'Post', onCancel: props.onClose,
          onSubmit: function (text) {
            if (!text.trim()) return;
            setItems(function (list) { return list.concat([{ id: 'c' + Date.now(), author: CMT_CURRENT_USER, time: '방금', text: text, mine: true, replies: [] }]); });
          }
        })));
  }

  // ── 편집 본문 (조회 항목 1:1 대응 폼) ──
  //   조회(ViewBody) 섹션·항목을 그대로 입력 컨트롤로 재구성.
  //   EDS 프리미티브만 사용 — Input·Select·Radio·Checkbox·DatePicker·Textarea.
  function field(label, control) {
    return h('div', { className: 'rms-frow' },
      h('span', { className: 'rms-flab font-label-sm is-emphasis' }, label),
      control,
      h(Tooltip, { label: 'Delete', position: 'left' }, h('button', { className: 'ic-btn', 'aria-label': 'Delete' }, ic('delete'))));
  }
  function flab(text) { return h('div', { className: 'rms-flab font-label-sm is-emphasis', style: { marginBottom: 'var(--space-3)' } }, text); }

  // 개발 목표 — 항목당 2줄 카드. 윗줄: 대분류(Select)·지표명(Input)·삭제 / 아랫줄: 단위·현재·목표(라벨 미니필드).
  var GOAL_CATS = ['Quality', 'Yield', 'Productivity', 'Cost', 'Safety'].map(function (c) { return { value: c, label: c }; });
  function goalField(label, node) {
    return h('div', { className: 'rms-goal-fld' },
      h('span', { className: 'rms-goal-fld__l font-label-sm is-emphasis' }, label),
      node);
  }
  function goalCard(v, i, onField, onDelete) {
    v = v || {};
    return h('div', { className: 'rms-goal-card', key: i },
      h('span', { className: 'rms-goal-card__n font-label-sm is-emphasis' }, i + 1),
      h('div', { className: 'rms-goal-card__body' },
        goalField('Category', h(Select, { value: v.cat || '', onChange: function (val) { onField(i, 'cat', val); }, placeholder: 'Select', options: GOAL_CATS })),
        goalField('Metric name', h(Input, { value: v.name || '', onChange: function (val) { onField(i, 'name', val); }, placeholder: 'Enter metric name' })),
        h('div', { className: 'rms-goal-card__grid' },
          goalField('Unit', h(UnitSelect, { value: v.unit || '', onChange: function (val) { onField(i, 'unit', val); }, placeholder: 'Unit' })),
          goalField('Target', h(SpecInput, { type: v.type || 'eq', onType: function (val) { onField(i, 'type', val); }, unit: v.unit, value: v.tgt, onChange: function (val) { onField(i, 'tgt', val); }, opMode: 'trigger' })),
          goalField('Current', h(SpecInput, { type: v.type || 'eq', unit: v.unit, value: v.cur, onChange: function (val) { onField(i, 'cur', val); }, opMode: 'static' })))),
      h(Tooltip, { label: 'Delete', position: 'left' }, h('button', { className: 'ic-btn rms-goal-card__del', 'aria-label': 'Delete', onClick: function () { onDelete(i); } }, ic('delete'))));
  }

  // 계획 일정 — 번호(자동) · 시점(DatePicker) · 내용(Input) · 삭제.
  function planRow(v, i, onField, onDelete) {
    v = v || {};
    return h('div', { className: 'rms-planrow', key: i },
      h('span', { className: 'rms-planrow__n font-label-sm is-emphasis' }, i + 1),
      h(DatePicker, { value: v.when || '', onChange: function (val) { onField(i, 'when', val); }, width: '100%' }),
      h(Input, { value: v.what || '', onChange: function (val) { onField(i, 'what', val); }, placeholder: 'Content (e.g. kickoff)' }),
      h(Tooltip, { label: 'Delete', position: 'left' }, h('button', { className: 'ic-btn', 'aria-label': 'Delete', onClick: function () { onDelete(i); } }, ic('delete'))));
  }

  // 상속 스펙(읽기 전용) — 공정에서 내려온 고정값. 뮤트 면 + '편집 불가' 안내로 입력 필드와 구분.
  function specCard(rows) {
    return h('div', { className: 'rms-spec' },
      rows.map(function (r, i) {
        return h(React.Fragment, { key: i },
          h('span', { className: 'rms-spec__k font-label-sm' }, r[0]),
          h('span', { className: 'rms-spec__v font-label-md is-emphasis' }, r[1]));
      }),
      h('span', { className: 'rms-spec__note font-label-sm' }, ic('lock', 16), 'Fixed by screen context · not editable'));
  }

  function EditBody(props) {
    var kind = props.kind;
    var isTech = (props.editKind || kind) === 'tech';
    var isCreate = !!props.isCreate;
    var kindLabel = isTech ? 'Element Technology' : 'Equipment';
    // 분류 체계 — 분류=구분(설비/요소기술, 헤더 세그먼트로 전환) · 제품/공정=화면 컨텍스트에서 확정(픽스).
    var classRows = [['Category', kindLabel], ['Product', props.product || '—'], ['Process', props.proc || '—']];
    // Equipment 타입 — 설비일 때만. 기준정보에서 선택(편집 가능).
    var EQUIP_TYPES = ['Equipment. 1', 'Equipment. 2', 'Equipment. 3', 'Equipment. 4', 'Equipment. 5', 'Equipment. 6'];
    var es = useState(''), equipType = es[0], setEquipType = es[1];
    // 제목 — N+n(자동 배정)과 별개로 사용자가 직접 붙이는 식별명. 아이템 박스 상단에 반영(말줄임, 1줄).
    var tls = useState(isCreate || /^N\+\d+$/.test(props.title || '') ? '' : (props.title || '')), titleVal = tls[0], setTitleVal = tls[1];
    // 개발 목표 · 계획 일정 — state로 관리. 신규 작성은 빈 폼으로 시작(⊕로 추가), 편집은 기존 데이터 플레이스홀더.
    var gs = useState(isCreate ? [] : [{ cat: 'Quality', name: '지표 A', unit: '-', type: 'eq', cur: { a: '0.0' }, tgt: { a: '0.0' } }]);
    var goalRows = gs[0], setGoalRows = gs[1];
    var ps = useState(isCreate ? [] : [{ when: '2025.01', what: '단계 1' }, { when: '2025.02', what: '단계 2' }, { when: '2025.03', what: '단계 3' }]);
    var planRows = ps[0], setPlanRows = ps[1];
    function upField(rows, setRows) { return function (i, k, val) { setRows(rows.map(function (r, j) { if (j !== i) return r; var n = Object.assign({}, r); n[k] = val; return n; })); }; }
    function delAt(rows, setRows) { return function (i) { setRows(rows.filter(function (_, j) { return j !== i; })); }; }
    var setGoalField = upField(goalRows, setGoalRows), delGoal = delAt(goalRows, setGoalRows);
    var addGoal = function () { setGoalRows(goalRows.concat([{ cat: '', name: '', unit: '', type: 'eq', cur: {}, tgt: {} }])); };
    var setPlanField = upField(planRows, setPlanRows), delPlan = delAt(planRows, setPlanRows);
    var addPlan = function () { setPlanRows(planRows.concat([{ when: '', what: '' }])); };
    return h('div', null,
      // 기본 정보 — 정체성 블록: 제목(사용자 입력) + 분류 체계(상속 · 읽기 전용). 구분은 헤더 세그먼트로 이동.
      Sec('Basic info',
        h('div', { className: 'rms-fieldset' },
          h('div', null,
            flab('Classification'),
            specCard(classRows)),
          !isTech ? h('div', null,
            flab('Equipment'),
            h(Select, { value: equipType, onChange: setEquipType, options: EQUIP_TYPES.map(function (n) { return { value: n, label: n }; }), placeholder: 'Select equipment' })) : null,
          h('div', null,
            flab('Title'),
            h(Input, { value: titleVal, onChange: setTitleVal, placeholder: 'Enter a title' })))),
      // 개요 — 개발 목적(Radio) · 개발 유형(Radio) · 기대 효과(Checkbox)
      Sec('Overview',
        h('div', { className: 'rms-fieldset' },
          h('div', null,
            flab('Purpose'),
            h('div', { className: 'rms-radio-grid' },
              h(Radio, { name: 'purpose', checked: !isCreate, onChange: function () {}, label: 'New product response' }),
              h(Radio, { name: 'purpose', onChange: function () {}, label: 'Equipment upgrade' }))),
          h('div', null,
            flab('Development type'),
            h('div', { className: 'rms-radio-grid' },
              h(Radio, { name: 'dtype', checked: !isCreate, onChange: function () {}, label: 'In-house development' }),
              h(Radio, { name: 'dtype', onChange: function () {}, label: 'External (joint)' }),
              h(Radio, { name: 'dtype', onChange: function () {}, label: 'External (outsourced)' }),
              h(Radio, { name: 'dtype', onChange: function () {}, label: 'Procurement' }))),
          h('div', null,
            flab('Expected impact'),
            h('div', { className: 'rms-radio-grid' },
              h(Checkbox, { onChange: function () {}, label: 'Productivity increase' }),
              h(Checkbox, { checked: !isCreate, onChange: function () {}, label: 'Yield increase' }),
              h(Checkbox, { onChange: function () {}, label: 'Labor reduction' }),
              h(Checkbox, { checked: !isCreate, onChange: function () {}, label: 'Performance increase' }))))),
      // 개발 목표 — 항목당 테두리 카드 + 추가
      Sec('Development goals',
        h('div', null,
          goalRows.map(function (g, i) { return goalCard(g, i, setGoalField, delGoal); }),
          h('div', { style: { marginTop: 'var(--space-4)' } }, h(Button, { variant: 'ghost', size: 'sm', iconLeft: 'add', onClick: addGoal }, 'Add')))),
      // 계획 일정 — 번호·시점·내용 스텝 + 추가
      Sec('Schedule',
        h('div', null,
          planRows.map(function (p, i) { return planRow(p, i, setPlanField, delPlan); }),
          h('div', { style: { marginTop: 'var(--space-4)' } }, h(Button, { variant: 'ghost', size: 'sm', iconLeft: 'add', onClick: addPlan }, 'Add')))),
      // 기술 개요 — 장문
      Sec('Technical overview', h(Textarea, { value: '', onChange: function () {}, placeholder: 'Enter a technical overview', rows: 5 })));
  }

  // 변경점 — 배포 버전 대비 변경 카드(배포마다 1장). 큰 흰 카드 + 테두리만, 내부는 작성자/일자 → 개발유형·일정(과거→현재, 과거는 취소선) → 사유(회색 바탕).
  function changes(rows) {
    if (!rows || !rows.length) return h('div', { className: 'rms-empty font-body-md' }, 'No change points.');
    return h('div', { className: 'rms-chg' },
      rows.map(function (r, i) {
        return h('div', { className: 'rms-chg__card', key: i },
          h('div', { className: 'rms-chg__head font-label-sm' },
            h('span', { className: 'rms-chg__author' }, r.author + ' / ' + r.team),
            h('span', { className: 'rms-chg__date' }, r.date)),
          h('div', { className: 'rms-chg__rows' },
            h('p', { className: 'rms-chg__row font-body-md' },
              h('span', { className: 'rms-chg__label' }, 'Dev type: '),
              h('span', { className: 'rms-chg__from is-strike' }, r.devType.from),
              ' ', h('span', { className: 'rms-chg__arw' }, '→'), ' ',
              h('span', { className: 'rms-chg__to is-emphasis' }, r.devType.to)),
            h('p', { className: 'rms-chg__row font-body-md' },
              h('span', { className: 'rms-chg__label' }, 'Schedule: '),
              h('span', { className: 'rms-chg__from is-strike' }, r.schedule.from),
              ' ', h('span', { className: 'rms-chg__arw' }, '→'), ' ',
              h('span', { className: 'rms-chg__to is-emphasis' }, r.schedule.to))),
          h('div', { className: 'rms-chg__reason font-body-md' },
            h('span', { className: 'rms-chg__reasonk font-label-sm' }, 'Reason'), r.reason));
      }));
  }

  // ── 시트 래퍼 ──
  function RoadmapSheet(props) {
    var open = props.open, kind = props.kind || 'tech', mode = props.mode || 'view';
    var data = (window.ELMRoadmap && window.ELMRoadmap.DETAIL[kind]) || {};
    var kindLabel = kind === 'equip' ? 'Equipment' : 'Element Technology';
    var ts = useState('info'), tab = ts[0], setTab = ts[1];
    var cs = useState(false), cmtOpen = cs[0], setCmtOpen = cs[1];
    // 편집 구분(설비/요소 기술) — 헤더 세그먼트와 폼이 공유하도록 시트 레벨에서 관리.
    var ks = useState(kind), editKind = ks[0], setEditKind = ks[1];
    React.useEffect(function () { setEditKind(kind); }, [kind, open]);
    var isTechEdit = editKind === 'tech';
    // create = 빈 작성 폼(신규), edit = 기존 아이템 편집. 둘 다 EditBody·와이드 폭을 공유.
    var isCreate = mode === 'create';
    var isEditMode = mode === 'edit' || isCreate;
    var comments = data.comments || [];
    // 시트가 닫히면 탭·코멘트 상태 리셋.
    React.useEffect(function () { if (!open) { setTab('info'); setCmtOpen(false); } }, [open]);
    // ── 사이드시트 폭 (EDS 토큰) ── 조회=표준(--sheet-w-std) / 편집=와이드(--sheet-w-wide).
    var SHEET_W = { std: 'var(--sheet-w-std)', wide: 'var(--sheet-w-wide)' };
    var width = isEditMode ? SHEET_W.wide : SHEET_W.std;
    // 헤더 — 읽기: 카테고리+제목 / 편집: "{구분} 편집" 컨텍스트
    var TABS = [{ value: 'info', label: 'Basic info' }, { value: 'changes', label: 'Change points' }, { value: 'related', label: 'Related items' }, { value: 'history', label: 'Version history' }];
    // 헤더 — 읽기: 제목 + 탭을 헤더 영역에 함께(메타는 기본 정보 탭 상단으로) / 편집: "{구분} 편집" 컨텍스트
    var headerTitle = isEditMode
      ? h('span', { className: 'rms-head rms-head--edit' },
          h('span', { className: 'rms-head__txt' },
            h('span', { className: 'rms-head__title font-heading-sm' }, isCreate ? 'Register new item' : 'Edit details')),
          // 구분(설비/요소기술) 전환은 신규 등록에서만 — 이미 생성된 아이템은 포맷을 바꿀 수 없음.
          isCreate ? h('span', { className: 'rms-head-seg' },
            h('div', { className: 'seg', role: 'tablist', 'aria-label': 'Type' },
              h('button', { className: 'seg-item' + (!isTechEdit ? ' is-selected' : ''), onClick: function () { setEditKind('equip'); } }, 'Equipment'),
              h('button', { className: 'seg-item' + (isTechEdit ? ' is-selected' : ''), onClick: function () { setEditKind('tech'); } }, 'Element Technology'))) : null)
      : h('span', { className: 'rms-vhead' },
          h('span', { className: 'rms-vhead__bar' },
            h('span', { className: 'rms-vhead__title font-heading-sm' }, props.title || data.title),
            h('span', { className: 'rms-head-acts' },
              h(Menu, { align: 'end', width: 200, items: [
                { label: 'Mark as complete' },
                { label: 'Exclude from roadmap' },
                { separator: true },
                { label: 'Delete', danger: true }
              ], trigger: h(Tooltip, { label: 'More', position: 'bottom' }, h(IconButton, { icon: 'show-more-vertical', variant: 'ghost', size: 'sm', label: 'More' })) }),
              h(Tooltip, { label: 'Open in new window', position: 'bottom' }, h(IconButton, { icon: 'link-external', variant: 'ghost', size: 'sm', label: 'Open in new window' })))),
          h('span', { className: 'rms-vhead__badges' },
            data.ver ? h(Badge, { variant: 'default', tone: 'neutral' }, 'Ver. ' + (data.ver || '').replace(/^Ver\.?\s*/i, '')) : null,
            TYPE_BADGE[data.type] ? h(Badge, { variant: 'default', tone: TYPE_BADGE[data.type][0] }, TYPE_BADGE[data.type][1]) : null,
            STATUS_BADGE[data.status] ? h('span', { className: 'font-label-sm', style: { color: data.status === 'reg' ? 'var(--text-brand)' : 'var(--text-gray-subtle)', display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' } }, ic(STATUS_BADGE[data.status][2], 12), STATUS_BADGE[data.status][1]) : null),
          h('span', { className: 'rms-vhead__tabs' },
            h(Tabs, { value: tab, onChange: setTab, tabs: TABS })));
    // 푸터 — 읽기: 코멘트 토글 · 편집(secondary) / 편집: 취소 · 저장 · 등록
    var footer = isEditMode
      ? h('div', { className: 'rms-foot' },
          h(Button, { variant: 'ghost', onClick: props.onClose }, 'Cancel'),
          h('div', { className: 'rms-foot__r' },
            isCreate ? null : h(Button, { variant: 'tertiary' }, 'Save'),
            h(Button, { variant: 'secondary' }, 'Register')))
      : h('div', { className: 'rms-foot' },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 'var(--space-2)' } },
            h(Button, {
              variant: cmtOpen ? 'tertiary' : 'ghost', iconLeft: 'comment',
              className: cmtOpen ? 'is-selected' : '',
              onClick: function () { setCmtOpen(function (v) { return !v; }); }
            }, comments.length ? 'Comments ' + comments.length : 'Comments'),
            h(Button, { variant: 'ghost', iconLeft: 'email' }, 'Send email')),
          h(Button, { variant: 'secondary', iconLeft: 'edit', onClick: function () { props.onEdit && props.onEdit(); } }, 'Edit'));
    // 본문 — 읽기: 탭 바 + 탭 콘텐츠 / 편집: 단일 폼
    var body = isEditMode
      ? h(EditBody, { kind: editKind, editKind: editKind, setEditKind: setEditKind, isCreate: isCreate, product: props.product, proc: props.proc, title: props.title })
      : h('div', { className: 'rms-tabpane' }, h(ViewBody, { kind: kind, data: data, title: props.title, tab: tab }));
    return h(React.Fragment, null,
      h(SideSheet, { open: open, onClose: props.onClose, width: width, footer: footer, title: headerTitle, className: isEditMode ? '' : 'is-modeless', closeOnOverlay: isEditMode, 'aria-label': (props.title || data.title || kindLabel) }, body),
      open && !isEditMode && cmtOpen ? h(CommentDrawer, { comments: comments, onClose: function () { setCmtOpen(false); } }) : null);
  }

  window.ELMRoadmapSheets = { RoadmapSheet: RoadmapSheet };
})();
