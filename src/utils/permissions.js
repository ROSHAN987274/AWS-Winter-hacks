import {
  ACCOUNT_STATUSES,
  ROLE_HOME_ROUTES,
  ROLES,
  STATUS_TRANSITIONS,
} from './constants';

export class ForbiddenError extends Error {
  constructor(message = 'You do not have permission to perform this action.') {
    super(message);
    this.name = 'ForbiddenError';
    this.status = 403;
    this.code = 'FORBIDDEN';
  }
}

export const ROLE_PERMISSIONS = {
  [ROLES.CITIZEN]: [
    'emergency:create',
    'emergency:read_own',
    'history:read_own',
    'notification:read_own',
    'support:contact',
  ],
  [ROLES.VOLUNTEER]: [
    'volunteer:profile_edit',
    'volunteer:toggle_availability',
    'assignment:respond',
    'assignment:update_status',
    'volunteer:history_read',
  ],
  [ROLES.COORDINATOR]: [
    'emergency:read_all',
    'emergency:review',
    'emergency:set_priority',
    'assignment:manage',
    'emergency:escalate',
    'resource:allocate',
    'volunteer:read_available',
    'assignment:confirm_resolved',
  ],
  [ROLES.ADMIN]: [
    'user:manage',
    'user:set_role',
    'platform:config',
    'audit:read',
  ],
};

export const ALL_PERMISSIONS = Array.from(
  new Set(Object.values(ROLE_PERMISSIONS).flat())
);

export const NAV_BY_ROLE = {
  [ROLES.CITIZEN]: [
    { to: '/citizen/dashboard', label: 'Dashboard', permission: 'emergency:read_own' },
    { to: '/citizen/report', label: 'Report emergency', permission: 'emergency:create' },
    { to: '/citizen/track', label: 'Track request', permission: 'emergency:read_own' },
    { to: '/citizen/history', label: 'History', permission: 'history:read_own' },
    { to: '/citizen/support', label: 'Support', permission: 'support:contact' },
  ],
  [ROLES.VOLUNTEER]: [
    { to: '/volunteer/dashboard', label: 'Assignments', permission: 'assignment:respond' },
    { to: '/volunteer/availability', label: 'Availability', permission: 'volunteer:toggle_availability' },
    { to: '/volunteer/profile', label: 'Profile', permission: 'volunteer:profile_edit' },
    { to: '/volunteer/history', label: 'History', permission: 'volunteer:history_read' },
  ],
  [ROLES.COORDINATOR]: [
    { to: '/coordinator/dashboard', label: 'Queue', permission: 'emergency:read_all' },
    { to: '/coordinator/map', label: 'Map', permission: 'emergency:read_all' },
    { to: '/coordinator/volunteers', label: 'Volunteers', permission: 'volunteer:read_available' },
    { to: '/coordinator/resources', label: 'Resources', permission: 'resource:allocate' },
    { to: '/coordinator/escalations', label: 'Escalations', permission: 'emergency:escalate' },
  ],
  [ROLES.ADMIN]: [
    { to: '/admin/dashboard', label: 'Users', permission: 'user:manage' },
    { to: '/admin/approvals', label: 'Volunteer approvals', permission: 'user:manage' },
    { to: '/admin/platform', label: 'Platform', permission: 'platform:config' },
    { to: '/admin/audit', label: 'Audit log', permission: 'audit:read' },
  ],
};

export const ROUTE_ACCESS_RULES = [
  { prefix: '/citizen', allowedRoles: [ROLES.CITIZEN] },
  { prefix: '/volunteer', allowedRoles: [ROLES.VOLUNTEER] },
  { prefix: '/coordinator', allowedRoles: [ROLES.COORDINATOR] },
  { prefix: '/admin', allowedRoles: [ROLES.ADMIN] },
];

export function isActiveAccount(user) {
  if (!user) return false;
  return !user.status || user.status === ACCOUNT_STATUSES.ACTIVE;
}

export function isPendingAccount(user) {
  return Boolean(user && user.status === ACCOUNT_STATUSES.PENDING);
}

export function isSuspendedAccount(user) {
  return Boolean(user && user.status === ACCOUNT_STATUSES.SUSPENDED);
}

export function hasRole(user, role) {
  return Boolean(user && user.role === role);
}

export function hasAnyRole(user, allowedRoles = []) {
  if (!user || !Array.isArray(allowedRoles) || allowedRoles.length === 0) {
    return false;
  }
  return allowedRoles.includes(user.role);
}

export function isStaffRole(user) {
  return hasAnyRole(user, [ROLES.COORDINATOR, ROLES.ADMIN]);
}

export function isPublicPortalRole(user) {
  return hasAnyRole(user, [ROLES.CITIZEN, ROLES.VOLUNTEER]);
}

export function can(user, permission) {
  if (!isActiveAccount(user)) return false;
  const list = ROLE_PERMISSIONS[user.role];
  if (!list) return false;
  return list.includes(permission);
}

export function assertPermission(user, permission, customMessage) {
  if (!can(user, permission)) {
    throw new ForbiddenError(
      customMessage || `Missing required permission: ${permission}`
    );
  }
}

export function getNavForUser(user) {
  if (!isActiveAccount(user)) return [];
  const items = NAV_BY_ROLE[user.role] || [];
  return items.filter((item) => can(user, item.permission));
}

export function canAccessRoute(user, pathname) {
  const path = String(pathname || '').split('?')[0];
  const rule = ROUTE_ACCESS_RULES.find(
    (entry) => path === entry.prefix || path.startsWith(`${entry.prefix}/`)
  );
  if (!rule) {
    return true;
  }
  if (!isActiveAccount(user)) {
    return false;
  }
  return hasAnyRole(user, rule.allowedRoles);
}

export function getHomeRouteForUser(user) {
  if (!user) return '/';
  return ROLE_HOME_ROUTES[user.role] || '/';
}

export function isStaffRoute(pathname) {
  const path = String(pathname || '').split('?')[0];
  return (
    path === '/coordinator' ||
    path.startsWith('/coordinator/') ||
    path === '/admin' ||
    path.startsWith('/admin/') ||
    path === '/staff/login'
  );
}

export function getLoginPathForRoute(pathname) {
  return isStaffRoute(pathname) ? '/staff/login' : '/login';
}

export function isSafeInternalPath(path) {
  if (typeof path !== 'string' || !path.startsWith('/')) return false;
  if (path.startsWith('//') || path.includes('://')) return false;
  return true;
}

export function canTransitionStatus(user, fromStatus, toStatus) {
  if (!isActiveAccount(user)) return false;
  const rule = STATUS_TRANSITIONS.find(
    (item) => item.from === fromStatus && item.to === toStatus
  );
  if (!rule) return false;
  return rule.roles.includes(user.role);
}

export function getAllowedNextStatuses(user, fromStatus) {
  if (!isActiveAccount(user)) return [];
  return STATUS_TRANSITIONS.filter(
    (item) => item.from === fromStatus && item.roles.includes(user.role)
  ).map((item) => item.to);
}
