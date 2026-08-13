/* ELM Project module — SPA screen ('project').
   · GNB rail (active: Project) + side menu + 'coming soon' empty state.
   · Side menu is structure-only (no action): Project List · Weekly Report Check · Weekly Report View ·
     Project Management (sub: Change Management · Calendar) · Dashboard · Settings.
   · Visuals: proto/project.scoped.css. Uses EDS components (.snav-item etc.) as-is. */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var GNB = E.GNB, Tooltip = E.Tooltip;
  var h = React.createElement;
  var useState = React.useState;

  function go(hash) { location.hash = hash; }
  function clerk() { return !!(window.ELMDemo && window.ELMDemo.role === 'Coordinator'); }

  function railSelect(k) {
    if (k === 'project') return;
    if (k === 'home') { go('#/home'); return; }
    if (k === 'roadmap') { var R = window.ELMRoutes; go(R ? R.roadmapLanding() : '#/cycles'); }
  }
  function identity() { return clerk() ? { av: 'L', name: 'Lee Ganza', role: 'Part Leader', dept: 'Equipment Development Team' } : { av: 'K', name: 'Kim Seolbi', role: 'Part Leader', dept: 'Equipment Development Team' }; }

  function leaf(label, opts) {
    opts = opts || {};
    return h('button', {
      className: 'snav-item' + (opts.active ? ' active' : '') + (opts.sub ? ' snav-sub' : ''),
      'aria-current': opts.active ? 'page' : undefined,
      key: label
    }, h('span', null, label));
  }

  function SideRail(props) {
    var mo = useState(true), mgmtOpen = mo[0], setMgmtOpen = mo[1];
    return h('aside', { className: 'snav' + (props.collapsed ? ' is-collapsed' : ''), id: 'snav', 'aria-label': 'Project' },
      h('div', { className: 'snav-head' },
        h('span', { className: 'snav-head__title' }, 'Project'),
        h(Tooltip, { label: 'Collapse side menu', position: 'left' }, h('button', { className: 'ic-btn snav-toggle', onClick: props.onCollapse, 'aria-label': 'Collapse side menu' },
          h('svg', { className: 'i16', 'aria-hidden': 'true' }, h('use', { href: '#i-sidebar-collapse' }))))),
      h('div', { id: 'snavBody' },
        h('div', { className: 'snav-section' },
          leaf('Project List', { active: true }),
          leaf('Weekly Report Check'),
          leaf('Weekly Report View'),
          h('button', { className: 'snav-item snav-parent', 'aria-expanded': String(mgmtOpen), onClick: function () { setMgmtOpen(!mgmtOpen); }, key: 'mgmt' },
            h('span', null, 'Project Management'),
            h('svg', { className: 'snav-caret' + (mgmtOpen ? ' is-open' : ''), 'aria-hidden': 'true' }, h('use', { href: '#i-chevron-down' }))),
          mgmtOpen ? leaf('Change Management', { sub: true }) : null,
          mgmtOpen ? leaf('Calendar', { sub: true }) : null,
          leaf('Dashboard'),
          leaf('Settings'))),
      h('div', { id: 'demoSlot', className: 'snav-foot' }));
  }

  function App() {
    var c = useState(false), collapsed = c[0], setCollapsed = c[1];
    var Shell = window.ELMShell || {};
    return h('div', { className: 'app has-topbar' },
      h(Shell.TopBar, { identity: identity(), onBrand: function () { go('#/home'); } }),
      collapsed ? h(Tooltip, { label: 'Expand side menu', position: 'right', className: 'snav-reopen-anchor', style: { display: 'inline-flex' } }, h('button', { className: 'snav-reopen', onClick: function () { setCollapsed(false); document.body.classList.remove('snav-off'); }, 'aria-label': 'Expand side menu' },
        h('svg', { className: 'i16', 'aria-hidden': 'true' }, h('use', { href: '#i-sidebar-expand' })))) : null,
      h(Shell.ModuleRail, { activeKey: 'project', onSelect: railSelect }),
      h(SideRail, { collapsed: collapsed, onCollapse: function () { setCollapsed(true); document.body.classList.add('snav-off'); } }),
      h('div', { className: 'main' },
        h('main', { className: 'scroll' },
          h('div', { className: 'proj-empty' },
            h('div', { className: 'proj-empty__ic', 'aria-hidden': 'true' }, h('svg', { className: 'i20' }, h('use', { href: '#i-roadmap' }))),
            h('h1', { className: 'proj-empty__t font-heading-sm' }, 'UX/UI improvements coming soon'),
            h('p', { className: 'proj-empty__d' }, 'This screen is currently in progress. A new experience is on the way.')))));
  }

  function mount(el) {
    var root = ReactDOM.createRoot(el);
    if (ReactDOM.flushSync) ReactDOM.flushSync(function () { root.render(h(App)); });
    else root.render(h(App));
    return root;
  }
  if (window.ELMSPA && window.ELMSPA.register) {
    window.ELMSPA.register('project', mount);
  } else {
    mount(document.getElementById('app'));
  }
})();
