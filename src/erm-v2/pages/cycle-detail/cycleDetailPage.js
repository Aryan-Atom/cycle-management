import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Menu,
  SectionMessage,
  Tabs,
  Tooltip,
} from '../../../design-system/eds.js';
import {
  WORKFLOW_STEPS,
  getCycleById,
  getDetailProcesses,
  getWorkflowSchedule,
  tallyAllProcesses,
} from '../../data/mockData.js';
import { getDdayInfo, getStatus, getStepInfo } from '../../utils/cycleHelpers.js';

function WfPop({ idx, narrow, wide, children }) {
  const ref = useRef(null);

  useEffect(() => {
    function place() {
      const el = ref.current;
      if (!el) return;
      const anchor = document.querySelector(`.cd-wf .cd-wf__nodebtn[data-wfidx="${idx}"]`);
      if (!anchor) return;
      const node = anchor.querySelector('.cd-wf__node');
      const nr = (node || anchor).getBoundingClientRect();
      const a = anchor.getBoundingClientRect();
      const m = 8;
      const half = (el.offsetWidth || 252) / 2;
      let cx = nr.left + nr.width / 2;
      cx = Math.max(half + m, Math.min(window.innerWidth - half - m, cx));
      el.style.left = `${Math.round(cx)}px`;
      const popH = el.offsetHeight || 140;
      let top = a.bottom + 8;
      if (top + popH > window.innerHeight - m) {
        const up = a.top - popH - 8;
        top = up >= m ? up : Math.max(m, window.innerHeight - popH - m);
      }
      el.style.top = `${Math.round(top)}px`;
    }

    place();
    const sc = document.querySelector('.scroll');
    const rail = document.querySelector('.cd-wf__steps');
    window.addEventListener('resize', place);
    if (sc) sc.addEventListener('scroll', place, { passive: true });
    if (rail) rail.addEventListener('scroll', place, { passive: true });
    return () => {
      window.removeEventListener('resize', place);
      if (sc) sc.removeEventListener('scroll', place);
      if (rail) rail.removeEventListener('scroll', place);
    };
  }, [idx, narrow, wide, children]);

  return (
    <div
      ref={ref}
      className={`cd-wf__pop${wide ? ' cd-wf__pop--wide' : ''}${narrow ? ' cd-wf__pop--narrow' : ''}`}
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  );
}

function kindCell(counts) {
  if (!counts || !counts.total) {
    return <span className="cd-kn is-zero">—</span>;
  }
  const full = counts.done === counts.total;
  return (
    <span className={`cd-kn${full ? ' is-full' : ''}`}>
      <b>{counts.done}</b>/{counts.total}
    </span>
  );
}

function statusCell(proc) {
  const pct = proc.total ? Math.round((proc.done / proc.total) * 100) : 0;
  const full = pct >= 100;
  return (
    <div className="cd-stat">
      <Badge variant="ghost" tone={full ? 'success' : 'primary'} className="is-emphasis">
        {proc.status}
      </Badge>
      <span className={`cd-stat__bar${full ? ' is-full' : ''}`}>
        <i style={{ width: `${pct}%` }} />
      </span>
      <span className={`cd-stat__frac${full ? ' is-full' : ''}`}>
        <b>{proc.done}</b>/{proc.total}
      </span>
    </div>
  );
}

function ItemRow({ item, type, notStarted }) {
  const badge = notStarted ? (
    <Badge variant="ghost" tone="neutral" className="is-emphasis">
      Waiting
    </Badge>
  ) : (
    <Badge variant="ghost" tone={item.done ? 'success' : 'warning'} className="is-emphasis">
      {item.done ? 'Completed' : 'Drafting'}
    </Badge>
  );

  const chk = (
    <svg className="cd-item__chk i16" aria-hidden="true">
      <use href="#i-check-mark" />
    </svg>
  );

  return (
    <div className={`cd-item${item.done ? '' : ' is-wip'}`} role="button" tabIndex={0} title="View changes">
      <div className="cd-item__name">
        <span className="cd-item__txt" title={item.name}>
          {item.name}
        </span>
        <span className="cd-item__meta">{type}</span>
      </div>
      <div className="cd-item__kc">{item.kind === '신규' ? chk : null}</div>
      <div className="cd-item__kc">{item.kind === '수정' ? chk : null}</div>
      <div className="cd-item__kc">{item.kind === '제외' ? chk : null}</div>
      <div className="cd-item__st">
        <span className="cd-item__statusbtn">{badge}</span>
      </div>
    </div>
  );
}

function WorkflowStepper({ cycle, schedule, openNode, onNode }) {
  const { current } = getStepInfo(cycle);
  const deployed = cycle.stage === 'Deployed';
  const idx = deployed ? 5 : current;
  const { plans, actual } = schedule;

  return (
    <div className="cd-wf" aria-label="Workflow stage">
      <div className="cd-wf__head">
        <span className="cd-wf__head-sp" />
        <div className="cd-wf__legend" aria-hidden="true">
          <span className="cd-wf__lg is-plan font-label-xs">
            <i />
            Planned completion date
          </span>
          <span className="cd-wf__lg is-actual font-label-xs">
            <i />
            Actual completion date
          </span>
        </div>
      </div>
      <div className="cd-wf__steps">
        <div className="cd-wf__step">
          {WORKFLOW_STEPS.map((stage, i) => {
            const done = (i < idx && i !== 3) || (i === 5 && deployed);
            const currentStage = i === idx && !done;
            const plan = plans[i] || '';
            const act = actual[i] || '';

            let valTxt = plan || 'Not set';
            let valCls = 'cd-wf__val font-label-sm';
            if (i === 0) {
              valTxt = act || plan || 'Not set';
              valCls += act || plan ? ' is-actual' : ' is-none';
            } else if (done) {
              valTxt = act || plan || '—';
              valCls += act || plan ? ' is-actual' : ' is-none';
            } else if (currentStage) {
              valTxt = plan || 'Not set';
              valCls += plan ? '' : ' is-none';
            } else {
              valCls += plan ? ' is-muted' : ' is-none';
            }

            const nodeInner = done ? (
              <svg aria-hidden="true">
                <use href="#i-check-mark" />
              </svg>
            ) : null;

            const stateText = done ? 'Done' : currentStage ? 'Current stage' : 'Planned';

            const pop =
              openNode === i ? (
                <WfPop idx={i} narrow>
                  <div className="cd-wf__pop-hd">
                    <b className="cd-wf__pop-title">{stage}</b>
                    <span className="cd-wf__pop-st font-label-sm">{stateText}</span>
                  </div>
                  <div className="cd-wf__pop-info">
                    <div className="cd-wf__pop-row">
                      <b className={plan ? '' : 'is-none'}>{plan || 'Not set'}</b>
                      <span>Planned date</span>
                    </div>
                    <div className="cd-wf__pop-row">
                      <b className={act ? '' : 'is-none'}>
                        {act || (done ? plan || '—' : 'Not recorded')}
                      </b>
                      <span>Actual date</span>
                    </div>
                  </div>
                </WfPop>
              ) : null;

            return (
              <span
                key={stage}
                className={`cd-wf__item${done ? ' is-done' : ''}${currentStage ? ' is-current' : ''}${i < WORKFLOW_STEPS.length - 1 ? ' has-line' : ''}${openNode === i ? ' is-open' : ''}`}
              >
                <button
                  type="button"
                  data-wfidx={i}
                  className="cd-wf__nodebtn"
                  aria-expanded={openNode === i ? 'true' : 'false'}
                  aria-label={`${stage} stage schedule`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onNode(openNode === i ? null : i);
                  }}
                >
                  <span className="cd-wf__noderow">
                    <span className="cd-wf__node">{nodeInner}</span>
                  </span>
                  <span className="cd-wf__lb font-label-md">{stage}</span>
                  <span className="cd-wf__dateline">
                    <span className={valCls}>{valTxt}</span>
                  </span>
                </button>
                {pop}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CompletionGate({ cycle, itemTally }) {
  const ready = cycle.rate >= 100;
  const drafting = itemTally.wip;
  const completed = itemTally.done;

  return (
    <div className="cd-gate" id="cdGate">
      <div className="cd-gate__head">
        <div className="cd-gate__rate">
          <span className={`cd-gate__pct${ready ? ' is-full' : ''}`}>{cycle.rate}%</span>
          <span className="cd-gate__ratelb">Completion</span>
        </div>
        <div className="cd-gate__legend">
          <Badge variant="ghost" tone="primary">
            Drafting <b>{drafting}</b>
          </Badge>
          <Badge variant="ghost" tone="success">
            Completed <b>{completed}</b>
          </Badge>
        </div>
      </div>
      <div className={`cd-gate__sbar${ready ? ' is-full' : ''}`}>
        <i className="done" style={{ width: `${cycle.rate}%` }} />
        <i className="wip" style={{ width: `${100 - cycle.rate}%` }} />
      </div>
    </div>
  );
}

function ProcessTable({ processes, openSet, onToggle, notStarted }) {
  return (
    <div className="cd-st">
      <div className="cd-stscroll">
        <div className="cd-grid" id="cdGrid">
          <div className="cd-row cd-st__head">
            <div className="cd-th cd-th--name">
              <span className="dt-th-sortable">
                Process
                <svg className="dt-th-sort-icon i12" aria-hidden="true">
                  <use href="#i-chevron-down" />
                </svg>
              </span>
            </div>
            <div className="cd-th">
              <span className="dt-th-sortable">
                new
                <svg className="dt-th-sort-icon i12" aria-hidden="true">
                  <use href="#i-chevron-down" />
                </svg>
              </span>
            </div>
            <div className="cd-th">
              <span className="dt-th-sortable">
                correction
                <svg className="dt-th-sort-icon i12" aria-hidden="true">
                  <use href="#i-chevron-down" />
                </svg>
              </span>
            </div>
            <div className="cd-th">
              <span className="dt-th-sortable">
                exception
                <svg className="dt-th-sort-icon i12" aria-hidden="true">
                  <use href="#i-chevron-down" />
                </svg>
              </span>
            </div>
            <div className="cd-th">
              <span className="dt-th-sortable">
                situation
                <svg className="dt-th-sort-icon i12" aria-hidden="true">
                  <use href="#i-chevron-down" />
                </svg>
              </span>
            </div>
          </div>
          {processes.map((proc, pi) => {
            const open = notStarted ? false : !!openSet[pi];
            const detailRows = [];
            if (open) {
              proc.sets.forEach((s, si) => {
                s.items.forEach((it, ii) => {
                  detailRows.push(
                    <ItemRow
                      key={`${pi}-${si}-${ii}`}
                      item={it}
                      type={s.type}
                      notStarted={notStarted}
                    />,
                  );
                });
              });
            }

            return (
              <div className="cd-pgroup" key={proc.name}>
                <div
                  className={`cd-row cd-prow${open ? ' is-open' : ''}${notStarted ? ' is-locked' : ''}`}
                  role={notStarted ? undefined : 'button'}
                  tabIndex={notStarted ? undefined : 0}
                  aria-expanded={notStarted ? undefined : open}
                  onClick={notStarted ? undefined : () => onToggle(pi)}
                  onKeyDown={
                    notStarted
                      ? undefined
                      : (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onToggle(pi);
                          }
                        }
                  }
                >
                  <div className="cd-pname">
                    {!notStarted ? (
                      <svg className="cd-pname__chev">
                        <use href="#i-chevron-right" />
                      </svg>
                    ) : null}
                    <span className="cd-pname__txt">{proc.name}</span>
                  </div>
                  <div className="cd-knc">{kindCell(notStarted ? null : proc.newCount)}</div>
                  <div className="cd-knc">{kindCell(notStarted ? null : proc.correction)}</div>
                  <div className="cd-knc">{kindCell(notStarted ? null : proc.exception)}</div>
                  <div>
                    {notStarted ? (
                      <div className="cd-stat">
                        <Badge variant="ghost" tone="neutral" className="is-emphasis">
                          Waiting
                        </Badge>
                      </div>
                    ) : (
                      statusCell(proc)
                    )}
                  </div>
                </div>
                {open ? <div className="cd-items">{detailRows}</div> : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CycleDetailPage({ cycleId, onNavigate }) {
  const cycle = getCycleById(cycleId);
  const [tab, setTab] = useState('status');
  const [openSet, setOpenSet] = useState({});
  const [openNode, setOpenNode] = useState(null);

  const schedule = useMemo(
    () => (cycle ? getWorkflowSchedule(cycle) : { plans: [], actual: [] }),
    [cycle],
  );
  const processes = useMemo(() => getDetailProcesses(cycleId), [cycleId]);
  const itemTally = useMemo(() => tallyAllProcesses(processes), [processes]);

  useEffect(() => {
    function onDocClick(e) {
      if (!e.target.closest('.cd-wf__nodebtn') && !e.target.closest('.cd-wf__pop')) {
        setOpenNode(null);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  if (!cycle) {
    return (
      <div className="cd-wrap">
        <div className="cd-empty">Cycle not found.</div>
        <Button variant="secondary" size="md" onClick={() => onNavigate('/erm-v2/cycle-management')}>
          Back to list
        </Button>
      </div>
    );
  }

  const deployed = cycle.stage === 'Deployed';
  const status = getStatus(cycle);
  const statusTone =
    status === 'Done' ? 'success' : status === 'Delayed' ? 'danger' : status === 'Planned' ? 'neutral' : 'primary';
  const dday = getDdayInfo(cycle);
  const { current } = getStepInfo(cycle);
  // Allow process expand with mock item data (matches prototype demo on Created/Planned cycles)
  const notStarted = false;

  function actionMessage() {
    if (deployed) {
      return (
        <div className="cd-actionmsg">
          <SectionMessage variant="success" title="Deployment complete">
            The cycle has been <b>Deployed</b>.
          </SectionMessage>
        </div>
      );
    }
    if (current >= 5) {
      return (
        <div className="cd-actionmsg">
          <SectionMessage variant="info" title="Current stage · Deployment">
            <b>Deploy</b> — clicking it lets general users view this.
          </SectionMessage>
        </div>
      );
    }
    return null;
  }

  function toggleProc(pi) {
    setOpenSet((prev) => ({ ...prev, [pi]: !prev[pi] }));
  }

  const tabs = [
    { value: 'status', label: 'Status' },
    { value: 'review', label: 'Meeting notes' },
    { value: 'history', label: 'Change history' },
  ];

  const moreMenu = (
    <Menu
      align="end"
      width={220}
      trigger={
        <Tooltip label="More" position="bottom">
          <Button variant="ghost" size="md" iconOnly="show-more-horizontal" aria-label="More" />
        </Tooltip>
      }
      items={[
        { label: 'Revert to previous stage', icon: 'refresh', disabled: true },
        { label: 'Delete cycle', icon: 'delete', danger: true, disabled: deployed },
      ]}
    />
  );

  return (
    <div className="cd-wrap">
      <header className="cd-head">
        <div className="cd-head__main">
          <div className="cd-head__titlerow">
            <h1 className="cd-head__title font-heading-md">{cycle.name}</h1>
          </div>
          <div className="cd-head__meta">
            <Badge variant="ghost" tone={statusTone} className="is-emphasis">
              {status === 'Done' ? 'Done' : status}
            </Badge>
            {!deployed && dday ? (
              <Badge tone={dday.cls === 'is-over' ? 'danger' : 'warning'} className="is-emphasis">
                {dday.text}
              </Badge>
            ) : null}
            <span className="cd-head__div" />
            <Badge tone="neutral" className="is-emphasis">
              {cycle.product} · {cycle.no}차
            </Badge>
            <span className="cd-head__div" />
            <span>
              Coordinator <b>{cycle.clerk}</b> Pro
            </span>
          </div>
        </div>
        <div className="cd-head__act">{moreMenu}</div>
      </header>

      <WorkflowStepper
        cycle={cycle}
        schedule={schedule}
        openNode={openNode}
        onNode={setOpenNode}
      />
      {actionMessage()}

      <div className="cd-tabs tab-line">
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
      </div>

      {tab === 'status' ? (
        <section className="cd-panel">
          <CompletionGate cycle={cycle} itemTally={itemTally} />
          <div className="cd-tools">
            <div className="cd-tools__left">
              <Button variant="tertiary" size="md" iconLeft="email">
                Reminder email
              </Button>
              <Button variant="tertiary" size="md" iconLeft="filter">
                Filter
              </Button>
            </div>
            <div className="cd-tools__right">
              <span className="font-label-sm" style={{ color: 'var(--text-gray-subtlest)' }}>
                {processes.length} items
              </span>
            </div>
          </div>
          <ProcessTable
            processes={processes}
            openSet={openSet}
            onToggle={toggleProc}
            notStarted={notStarted}
          />
        </section>
      ) : null}

      {tab === 'review' ? (
        <section className="cd-panel">
          <div className="hist-empty font-body-sm">No meeting notes yet.</div>
        </section>
      ) : null}

      {tab === 'history' ? (
        <section className="cd-panel">
          <div className="hist-empty font-body-sm">No history yet.</div>
        </section>
      ) : null}
    </div>
  );
}

export default CycleDetailPage;
