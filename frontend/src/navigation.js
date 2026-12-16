export const TAB_ROUTES = {
  inventory: '/properties',
  clients: '/clients',
  visits: '/visits',
  pipeline: '/deals',
  workflow: '/workflow',
  staff_requests: '/admin/staff'
};

const ROUTE_TABS = Object.fromEntries(
  Object.entries(TAB_ROUTES).map(([tab, route]) => [route, tab])
);

export function getTabFromPath(pathname) {
  return ROUTE_TABS[pathname] || 'inventory';
}

export function isSettingsPath(pathname) {
  return pathname === '/settings';
}

export function getCanonicalPath(pathname) {
  return pathname === '/' || pathname === '/dashboard' ? TAB_ROUTES.inventory : null;
}
