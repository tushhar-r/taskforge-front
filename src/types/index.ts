// ─── Enums ───────────────────────────────────────────────────────────────────

/** Granular permission flags — mirrors backend Permission enum exactly */
export enum Permission {
  // System Administration
  MANAGE_USERS = 'MANAGE_USERS',
  MANAGE_ROLES = 'MANAGE_ROLES',

  // Teams
  TEAM_WRITE = 'TEAM_WRITE',
  TEAM_READ = 'TEAM_READ',

  // Clients
  CLIENT_WRITE = 'CLIENT_WRITE',
  CLIENT_READ = 'CLIENT_READ',

  // Timesheets
  TIMESHEET_SUBMIT = 'TIMESHEET_SUBMIT',
  TIMESHEET_VIEW_PERSONAL = 'TIMESHEET_VIEW_PERSONAL',
  TIMESHEET_MANAGE_TEAM = 'TIMESHEET_MANAGE_TEAM',
}

export enum TimesheetStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
}

// ─── Role ─────────────────────────────────────────────────────────────────────

export interface SanitizedRole {
  id: string;
  name: string;
  permissions: Permission[];
  description?: string;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  /** Populated role object from the backend — NOT a plain string anymore */
  role: SanitizedRole;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends AuthCredentials {
  name: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    tokens: AuthTokens;
  };
  message: string;
}

// ─── Role Payloads ────────────────────────────────────────────────────────────

export interface CreateRolePayload {
  name: string;
  permissions: Permission[];
  description?: string;
}

export interface UpdateRolePayload {
  name?: string;
  permissions?: Permission[];
  description?: string;
}

// ─── User Payloads ────────────────────────────────────────────────────────────

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  roleId?: string;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  roleId?: string;
}

// ─── Team ─────────────────────────────────────────────────────────────────────

export interface Team {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTeamPayload {
  name: string;
  description?: string;
}

export interface UpdateTeamPayload extends Partial<CreateTeamPayload> {}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string | User;
  /** Role within this specific team — separate from the user's system role */
  role: 'manager' | 'employee';
  assignedClientIds: string[];
  joinedAt: string;
}

export interface TeamClient {
  id: string;
  teamId: string;
  clientId: string | Client;
  linkedAt: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Client ───────────────────────────────────────────────────────────────────

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  companyName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClientPayload {
  name: string;
  email?: string;
  phone?: string;
  companyName?: string;
}

export interface UpdateClientPayload extends Partial<CreateClientPayload> {}

// ─── Timesheet ────────────────────────────────────────────────────────────────

export interface TaskLog {
  id: string;
  title: string;
  description?: string;
  durationMinutes: number;
  tags?: string[];
}

export interface CreateTaskLogPayload {
  title: string;
  description?: string;
  durationMinutes: number;
  tags?: string[];
}

export interface TimesheetEntry {
  id: string;
  employeeId: string;
  employeeName?: string;
  teamId: string;
  teamName?: string;
  clientId: string;
  clientName?: string;
  date: string;
  totalHours: number;
  notes?: string;
  status: TimesheetStatus;
  tasks: TaskLog[];
  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTimesheetPayload {
  teamId: string;
  clientIds: string[];
  date: string;
  totalHours?: number;
  notes?: string;
  tasks?: CreateTaskLogPayload[];
}

export interface UpdateTimesheetPayload {
  totalHours?: number;
  notes?: string;
  tasks?: CreateTaskLogPayload[];
}

export interface TimesheetFilters {
  startDate?: string;
  endDate?: string;
  clientId?: string;
  teamId?: string;
  employeeId?: string;
  status?: TimesheetStatus | 'all';
  page?: number;
  limit?: number;
}

// ─── API ──────────────────────────────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: PaginationMeta;
  message: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// ─── UI ───────────────────────────────────────────────────────────────────────

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'warning';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface SelectOption {
  label: string;
  value: string;
}
