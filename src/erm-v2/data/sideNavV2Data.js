/**
 * Side navigation configuration for erm-v2.
 * Map sections/items here — SideNavV2 reads this file only.
 */

const MODULE_TITLE = 'Equipment Roadmap';

const ROUTE_PREFIX = '/erm-v2';

const NAV_SECTIONS = [
  {
    label: 'Management',
    items: [
      { key: 'cycle-management', label: 'Cycle Management', path: `${ROUTE_PREFIX}/cycle-management`, icon: 'cycle' },
      { key: 'permissions', label: 'Permission Management', path: `${ROUTE_PREFIX}/permissions`, icon: 'lock' },
    ],
  },
  {
    label: 'Equipment Roadmap',
    items: [
      { key: 'product-a', label: 'Product A', path: `${ROUTE_PREFIX}/product-roadmap?p=Product A`, icon: 'product' },
      { key: 'product-b', label: 'Product B', path: `${ROUTE_PREFIX}/product-roadmap?p=Product B`, icon: 'product' },
      { key: 'product-c', label: 'Product C', path: `${ROUTE_PREFIX}/product-roadmap?p=Product C`, icon: 'product' },
    ],
  },
];

/** Resolve active nav key from current pathname + search */
function resolveActiveKey(pathname, search) {
  if (pathname.includes('/cycle-management') || pathname.includes('/cycle-detail') || pathname.includes('/create-cycle')) {
    return 'cycle-management';
  }
  if (pathname.includes('/permissions')) return 'permissions';
  if (pathname.includes('/product-roadmap')) {
    const params = new URLSearchParams(search || '');
    const product = params.get('p');
    if (product === 'Product A') return 'product-a';
    if (product === 'Product B') return 'product-b';
    if (product === 'Product C') return 'product-c';
  }
  return 'cycle-management';
}

function getNavItemByKey(key) {
  for (const section of NAV_SECTIONS) {
    const item = section.items.find((i) => i.key === key);
    if (item) return item;
  }
  return null;
}

const sideNavData = {
  MODULE_TITLE,
  ROUTE_PREFIX,
  NAV_SECTIONS,
  resolveActiveKey,
  getNavItemByKey,
};

export default sideNavData;
export {
  MODULE_TITLE,
  ROUTE_PREFIX,
  NAV_SECTIONS,
  resolveActiveKey,
  getNavItemByKey,
};
