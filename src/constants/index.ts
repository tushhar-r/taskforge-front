// ─── Auth Endpoints ────────────────────────────────────────────────────────────

export const AUTH_ENDPOINTS = {
  LOGIN:    '/api/auth/login',
  REGISTER: '/api/auth/register',
  ME:       '/api/auth/me',
  LOGOUT:   '/api/auth/logout',
} as const;

// ─── Task Endpoints ────────────────────────────────────────────────────────────

export const TASK_ENDPOINTS = {
  GET_ALL:    '/api/tasks',
  CREATE:     '/api/tasks',
  GET_BY_ID:  (id: string) => `/api/tasks/${id}`,
  UPDATE:     (id: string) => `/api/tasks/${id}`,
  DELETE:     (id: string) => `/api/tasks/${id}`,
} as const;

// ─── Storage Keys ──────────────────────────────────────────────────────────────

export const STORAGE_KEYS = {
  TOKEN: import.meta.env.VITE_TOKEN_KEY ?? 'taskforge_token',
  USER:  import.meta.env.VITE_USER_KEY  ?? 'taskforge_user',
} as const;

// ─── Routes ────────────────────────────────────────────────────────────────────

export const ROUTES = {
  LOGIN:     '/login',
  REGISTER:  '/register',
  DASHBOARD: '/dashboard',
  TASKS:     '/dashboard/tasks',
  TASK:      (id: string) => `/dashboard/tasks/${id}`,
} as const;

// ─── Task Config ───────────────────────────────────────────────────────────────

export const TASK_STATUS_LABELS: Record<string, string> = {
  all:         'All',
  todo:        'To Do',
  in_progress: 'In Progress',
  done:        'Done',
};

export const TASK_PRIORITY_LABELS: Record<string, string> = {
  all:    'All Priorities',
  low:    'Low',
  medium: 'Medium',
  high:   'High',
};

export const TASK_STATUS_COLORS: Record<string, string> = {
  todo:        'bg-slate-700 text-slate-300',
  in_progress: 'bg-forge-900 text-forge-300',
  done:        'bg-emerald-900/60 text-emerald-400',
};

export const TASK_PRIORITY_COLORS: Record<string, string> = {
  low:    'text-slate-400',
  medium: 'text-amber-400',
  high:   'text-rose-400',
};
