// ─── Auth Endpoints ───────────────────────────────────────────────────────────

export const AUTH_ENDPOINTS = {
  LOGIN:    '/api/auth/login',
  REGISTER: '/api/auth/register',
  ME:       '/api/auth/me',
  LOGOUT:   '/api/auth/logout',
} as const;

// ─── User Endpoints ───────────────────────────────────────────────────────────

export const USER_ENDPOINTS = {
  GET_ALL:   '/api/users',
  CREATE:    '/api/users',
  GET_BY_ID: (id: string) => `/api/users/${id}`,
  UPDATE:    (id: string) => `/api/users/${id}`,
  DELETE:    (id: string) => `/api/users/${id}`,
} as const;

// ─── Role Endpoints ───────────────────────────────────────────────────────────

export const ROLE_ENDPOINTS = {
  GET_ALL:   '/api/roles',
  CREATE:    '/api/roles',
  GET_BY_ID: (id: string) => `/api/roles/${id}`,
  UPDATE:    (id: string) => `/api/roles/${id}`,
  DELETE:    (id: string) => `/api/roles/${id}`,
} as const;

// ─── Team Endpoints ───────────────────────────────────────────────────────────

export const TEAM_ENDPOINTS = {
  GET_ALL:         '/api/teams',
  CREATE:          '/api/teams',
  GET_BY_ID:       (id: string) => `/api/teams/${id}`,
  UPDATE:          (id: string) => `/api/teams/${id}`,
  DELETE:          (id: string) => `/api/teams/${id}`,
  GET_MEMBERS:     (id: string) => `/api/teams/${id}/members`,
  ADD_MEMBER:      (id: string) => `/api/teams/${id}/members`,
  REMOVE_MEMBER:   (id: string, userId: string) => `/api/teams/${id}/members/${userId}`,
  GET_CLIENTS:     (id: string) => `/api/teams/${id}/clients`,
  LINK_CLIENT:     (id: string) => `/api/teams/${id}/clients`,
  UNLINK_CLIENT:   (id: string, clientId: string) => `/api/teams/${id}/clients/${clientId}`,
  ASSIGN_CLIENT:   (id: string, userId: string, clientId: string) => `/api/teams/${id}/members/${userId}/clients/${clientId}`,
  UNASSIGN_CLIENT: (id: string, userId: string, clientId: string) => `/api/teams/${id}/members/${userId}/clients/${clientId}`,
} as const;

// ─── Client Endpoints ─────────────────────────────────────────────────────────

export const CLIENT_ENDPOINTS = {
  GET_ALL:   '/api/clients',
  CREATE:    '/api/clients',
  GET_BY_ID: (id: string) => `/api/clients/${id}`,
  UPDATE:    (id: string) => `/api/clients/${id}`,
  DELETE:    (id: string) => `/api/clients/${id}`,
} as const;

// ─── Timesheet Endpoints ──────────────────────────────────────────────────────

export const TIMESHEET_ENDPOINTS = {
  CREATE:      '/api/timesheet',
  GET_MINE:    '/api/timesheet/me',
  GET_BY_ID:   (id: string) => `/api/timesheet/${id}`,
  UPDATE:      (id: string) => `/api/timesheet/${id}`,
  SUBMIT:      (id: string) => `/api/timesheet/${id}/submit`,
  DELETE:      (id: string) => `/api/timesheet/${id}`,
  GET_TEAM:    (teamId: string) => `/api/timesheet/team/${teamId}`,
  EXPORT_TEAM: (teamId: string) => `/api/timesheet/team/${teamId}/export`,
} as const;

// ─── Storage Keys ─────────────────────────────────────────────────────────────

export const STORAGE_KEYS = {
  TOKEN: import.meta.env.VITE_TOKEN_KEY ?? 'taskforge_token',
  USER:  import.meta.env.VITE_USER_KEY  ?? 'taskforge_user',
} as const;

// ─── Routes ───────────────────────────────────────────────────────────────────

export const ROUTES = {
  LOGIN:          '/login',
  REGISTER:       '/register',
  PROFILE:        '/profile',
  DASHBOARD:      '/dashboard',
  MANAGER:        '/manager',
  ADMIN:          '/admin',
  ADMIN_USERS:    '/admin/users',
  ADMIN_ROLES:    '/admin/roles',
  ADMIN_TEAMS:    '/admin/teams',
  ADMIN_CLIENTS:  '/admin/clients',
} as const;

// ─── Permission Labels (for UI rendering) ─────────────────────────────────────

export const PERMISSION_LABELS: Record<string, string> = {
  MANAGE_USERS:           'Manage Users',
  MANAGE_ROLES:           'Manage Roles',
  TEAM_WRITE:             'Edit Teams',
  TEAM_READ:              'View Teams',
  CLIENT_WRITE:           'Edit Clients',
  CLIENT_READ:            'View Clients',
  TIMESHEET_SUBMIT:       'Submit Timesheets',
  TIMESHEET_VIEW_PERSONAL:'View Own Timesheets',
  TIMESHEET_MANAGE_TEAM:  'Manage Team Timesheets',
};

export const PERMISSION_GROUPS: { label: string; keys: string[] }[] = [
  {
    label: 'System',
    keys: ['MANAGE_USERS', 'MANAGE_ROLES'],
  },
  {
    label: 'Teams',
    keys: ['TEAM_READ', 'TEAM_WRITE'],
  },
  {
    label: 'Clients',
    keys: ['CLIENT_READ', 'CLIENT_WRITE'],
  },
  {
    label: 'Timesheets',
    keys: ['TIMESHEET_VIEW_PERSONAL', 'TIMESHEET_SUBMIT', 'TIMESHEET_MANAGE_TEAM'],
  },
];

// ─── UI Constants ─────────────────────────────────────────────────────────────

export const TIMESHEET_STATUS_COLORS: Record<string, string> = {
  draft:     'bg-amber-900/60 text-amber-400',
  submitted: 'bg-emerald-900/60 text-emerald-400',
};
