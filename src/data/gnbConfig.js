/* ELM GNB — global shared config (single source).
   Every page (home·cycles·cycle-detail·permissions·create) uses these items/utilities as-is
   so the GNB never differs per page. Change it here only.
   · items     : module nav (Home·Equipment·Roadmap·Project)
   · utilities : global tools (search·notifications·permissions·support)
   · permissions : separate page to view/request all my roles (cross-module) — not yet built, no link. */
(function () {
  window.ELMGnb = {
    items: function () {
      return [
        { key: 'home', icon: 'home', label: 'Home' },
        { key: 'equip', icon: 'grid', label: 'Equipment', disabled: true },
        { key: 'roadmap', icon: 'roadmap', label: 'Roadmap' },
        { key: 'project', icon: 'calendar', label: 'Project' },
        { key: 'bom', icon: 'list-bulleted', label: 'BOM', disabled: true },
        { key: 'changes', icon: 'changes', label: 'Changes', disabled: true },
        { key: 'monitor', icon: 'dashboard', label: 'Monitor', disabled: true },
        { key: 'supplier', icon: 'department', label: 'Suppliers', disabled: true },
        { key: 'master', icon: 'table', label: 'Master', disabled: true }
      ];
    },
    utilities: function () {
      return [
        { key: 'search', icon: 'search', label: 'Search' },
        { key: 'noti', icon: 'notification', label: 'Notifications', dot: true },
        { key: 'perm', icon: 'person', label: 'Permission Management' },
        { key: 'help', icon: 'question-circle', label: 'Support & Help' }
      ];
    },
    onUtility: function (key) {
      if (key === 'perm') { location.hash = '#/my-permissions'; }
    }
  };
})();
