/**
 * Module rail (dark GNB) items — mirrors src/data/gnbConfig.js for erm-v2.
 */

const MODULE_RAIL_ITEMS = [
  { key: 'home', icon: 'home', label: 'Home' },
  { key: 'equip', icon: 'grid', label: 'Equipment', disabled: true },
  { key: 'roadmap', icon: 'roadmap', label: 'Roadmap' },
  { key: 'project', icon: 'calendar', label: 'Project' },
  { key: 'bom', icon: 'list-bulleted', label: 'BOM', disabled: true },
  { key: 'changes', icon: 'changes', label: 'Changes', disabled: true },
  { key: 'monitor', icon: 'dashboard', label: 'Monitor', disabled: true },
  { key: 'supplier', icon: 'department', label: 'Suppliers', disabled: true },
  { key: 'master', icon: 'table', label: 'Master', disabled: true },
];

export default MODULE_RAIL_ITEMS;
export { MODULE_RAIL_ITEMS };
