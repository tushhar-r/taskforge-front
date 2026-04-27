import { apiClient } from './apiClient';
import { TIMESHEET_ENDPOINTS, STORAGE_KEYS } from '@/constants';
import type { 
  ApiResponse, 
  PaginatedResponse, 
  TimesheetEntry, 
  CreateTimesheetPayload, 
  UpdateTimesheetPayload,
  TimesheetFilters
} from '@/types';

// Helper to append filters to query string
const buildQuery = (filters?: TimesheetFilters) => {
  if (!filters) return '';
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      params.append(key, String(value));
    }
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
};

export const timesheetService = {
  // ─── Employee personal views ──────────────────────────────────────────────
  getMine(filters?: TimesheetFilters) {
    return apiClient.get<ApiResponse<PaginatedResponse<TimesheetEntry>>>(
      `${TIMESHEET_ENDPOINTS.GET_MINE}${buildQuery(filters)}`
    );
  },

  // ─── Manager team views ───────────────────────────────────────────────────
  getTeamEntries(teamId: string, filters?: TimesheetFilters) {
    return apiClient.get<ApiResponse<PaginatedResponse<TimesheetEntry>>>(
      `${TIMESHEET_ENDPOINTS.GET_TEAM(teamId)}${buildQuery(filters)}`
    );
  },

  async exportTeamEntries(teamId: string, filters?: TimesheetFilters): Promise<void> {
    // We use a custom fetch here because apiClient currently assumes a JSON response.
    // Exporting CSV returns a Blob.
    const url = `${import.meta.env.VITE_API_BASE_URL ?? ''}${TIMESHEET_ENDPOINTS.EXPORT_TEAM(teamId)}${buildQuery(filters)}`;
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    
    const response = await fetch(url, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (!response.ok) {
      throw new Error(`Export failed: ${response.statusText}`);
    }

    // Trigger download
    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `timesheets_team_${teamId}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(downloadUrl);
  },

  // ─── Shared CRUDS ─────────────────────────────────────────────────────────
  getById(id: string) {
    return apiClient.get<ApiResponse<TimesheetEntry>>(TIMESHEET_ENDPOINTS.GET_BY_ID(id));
  },

  create(payload: CreateTimesheetPayload) {
    return apiClient.post<ApiResponse<TimesheetEntry>>(TIMESHEET_ENDPOINTS.CREATE, payload);
  },

  update(id: string, payload: UpdateTimesheetPayload) {
    return apiClient.put<ApiResponse<TimesheetEntry>>(TIMESHEET_ENDPOINTS.UPDATE(id), payload);
  },

  submit(id: string) {
    return apiClient.patch<ApiResponse<TimesheetEntry>>(TIMESHEET_ENDPOINTS.SUBMIT(id), {});
  },

  delete(id: string) {
    return apiClient.delete<ApiResponse<null>>(TIMESHEET_ENDPOINTS.DELETE(id));
  },
};
