/* proto-en/stub-screens.js — English demo copy.
   3 placeholder ("coming soon") screens for routing/link continuity:
     · product-roadmap : Product roadmap view (clerk) — full product overview.
     · process-view    : Process roadmap view (member) — processes I own.
     · item-write      : Item authoring (member) — write/reply spec items.
   Body is an EDS empty-state placeholder. Shell (TopBar·ModuleRail·SideRail) reuses global components. */
(function () {
  var E = window.ELMDesignSystemEDS_b60b18 || {};
  var Badge = E.Badge, Icon = E.Icon, Breadcrumb = E.Breadcrumb;
  var h = React.createElement;
  var useState = React.useState, useEffect = React.useEffect;

  function R() { return window.ELMRoutes; }
  function href(p) { return R() ? R().href(p) : p; }
  function delayNav(p) { var u = href(p); setTimeout(function () { location.href = u; }, 80); }
  function role() { return R() ? R().currentRole() : 'Coordinator'; }
  function query() { try { return window.ELMSPA ? window.ELMSPA.query() : new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } }

  var PRODUCTS = (window.ELMCycles && window.ELMCycles.PRODUCTS.slice()) || ['Product A', 'Product B', 'Product C'];
  var MEMBER_PROC = (window.ELMCycles && window.ELMCycles.MEMBER_PROC) || [
    { name: 'Process A-3', product: 'Product A', cid: 'Product A-8' },
    { name: 'Process A-4', product: 'Product A', cid: 'Product A-8' },
    { name: 'Process A-5', product: 'Product A', cid: 'Product A-8' }
  ];

  function Rail(props) {
    return h(window.ELMShell.ModuleRail, { activeKey: props.navKey || 'roadmap',
      onSelect: function (k) { if (k === 'home') { props.onNav('home'); delayNav('ELM home.html'); } } });
  }

  function Placeholder(props) {
    return h('div', { className: 'stub-wrap' },
      h('div', { className: 'stub-phead' }, h('h1', { className: 'font-heading-lg' }, props.title)),
      h('div', { className: 'stub-card' },
        h('div', { className: 'empty-state' },
          h('div', { className: 'empty-state__ic' }, h(Icon, { name: props.icon || 'roadmap', size: 20 })),
          h('h2', null, props.heading),
          h('p', null, props.desc),
          h('div', { className: 'stub-tag' }, h(Badge, { tone: 'neutral' }, 'Coming soon')))));
  }

  function makeApp(render) {
    return function App() {
      var c = useState(false), collapsed = c[0], setCollapsed = c[1];
      var nv = useState(null), navKey = nv[0], setNavKey = nv[1];
      var r = useState(role()), curRole = r[0], setRole = r[1];
      useEffect(function () {
        function onChange() { setRole(role()); }
        window.addEventListener('elmdemochange', onChange);
        return function () { window.removeEventListener('elmdemochange', onChange); };
      }, []);
      var Shell = window.ELMShell || {};
      var view = render(curRole);
      return h('div', { className: 'app has-topbar' },
        h(Shell.TopBar, { onBrand: function () { delayNav('ELM home.html'); } }),
        h(Rail, { navKey: navKey, onNav: setNavKey }),
        h(Shell.SideRail, { module: 'roadmap', active: { product: view.activeProduct, proc: view.activeProc } }),
        h('div', { className: 'main' }, h('main', { className: 'scroll' }, h(Placeholder, view.placeholder))));
    };
  }

  var ProductRoadmap = makeApp(function () {
    var p = query().get('p'); try { p = p ? decodeURIComponent(p) : ''; } catch (e) {}
    if (PRODUCTS.indexOf(p) < 0) p = PRODUCTS[0];
    return { activeProduct: p, activeProc: null,
      placeholder: { crumb: [p], title: p + ' Roadmap', icon: 'roadmap',
        heading: 'Product roadmap view coming soon',
        desc: 'A screen to view every cycle, process, and spec overview for the product in one place. Coming soon.' } };
  });

  var ProcessView = makeApp(function () {
    var proc = query().get('proc'); try { proc = proc ? decodeURIComponent(proc) : ''; } catch (e) {}
    var cid = query().get('c'); try { cid = cid ? decodeURIComponent(cid) : ''; } catch (e) {}
    var found = MEMBER_PROC.filter(function (m) { return m.name === proc; })[0] || MEMBER_PROC.filter(function (m) { return m.cid === cid; })[0];
    if (!proc && found) proc = found.name;
    if (!proc) proc = MEMBER_PROC[0].name, found = MEMBER_PROC[0];
    var product = found ? found.product : '';
    return { activeProduct: null, activeProc: proc,
      placeholder: { crumb: product ? [product, proc] : [proc], title: proc + ' Roadmap', icon: 'roadmap',
        heading: 'Process roadmap view coming soon',
        desc: 'A screen to view roadmap items and spec history for processes I own. Coming soon.' } };
  });

  var ItemWrite = makeApp(function () {
    var item = query().get('item'); try { item = item ? decodeURIComponent(item) : ''; } catch (e) {}
    return { activeProduct: null, activeProc: null,
      placeholder: { crumb: ['Item Authoring'], title: item || 'Item Authoring', icon: 'edit',
        heading: 'Item authoring screen coming soon',
        desc: 'A screen for owners to write and reply to spec items. Coming soon.' } };
  });

  function mounter(Comp) {
    return function (el) {
      var root = ReactDOM.createRoot(el);
      if (ReactDOM.flushSync) ReactDOM.flushSync(function () { root.render(h(Comp)); });
      else root.render(h(Comp));
      return root;
    };
  }

  if (window.ELMSPA && window.ELMSPA.register) {
    window.ELMSPA.register('product-roadmap', mounter(ProductRoadmap));
    window.ELMSPA.register('item-write', mounter(ItemWrite));
  }
})();
