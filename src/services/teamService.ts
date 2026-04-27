import { apiClient } from './apiClient';
import { TEAM_ENDPOINTS } from '@/constants';
import type { 
  ApiResponse, 
  Team, 
  CreateTeamPayload, 
  UpdateTeamPayload,
  TeamMember,
  TeamClient
} from '@/types';

export const teamService = {
  // ─── Teams ────────────────────────────────────────────────────────────────
  getAll() {
    return apiClient.get<ApiResponse<Team[]>>(TEAM_ENDPOINTS.GET_ALL);
  },

  getById(id: string) {
    return apiClient.get<ApiResponse<Team>>(TEAM_ENDPOINTS.GET_BY_ID(id));
  },

  create(payload: CreateTeamPayload) {
    return apiClient.post<ApiResponse<Team>>(TEAM_ENDPOINTS.CREATE, payload);
  },

  update(id: string, payload: UpdateTeamPayload) {
    return apiClient.put<ApiResponse<Team>>(TEAM_ENDPOINTS.UPDATE(id), payload);
  },

  delete(id: string) {
    return apiClient.delete<ApiResponse<null>>(TEAM_ENDPOINTS.DELETE(id));
  },

  // ─── Members ──────────────────────────────────────────────────────────────
  getMembers(teamId: string) {
    return apiClient.get<ApiResponse<TeamMember[]>>(TEAM_ENDPOINTS.GET_MEMBERS(teamId));
  },

  addMember(teamId: string, payload: { userId: string; role: 'manager' | 'employee' }) {
    return apiClient.post<ApiResponse<TeamMember>>(TEAM_ENDPOINTS.ADD_MEMBER(teamId), payload);
  },

  removeMember(teamId: string, userId: string) {
    return apiClient.delete<ApiResponse<null>>(TEAM_ENDPOINTS.REMOVE_MEMBER(teamId, userId));
  },

  // ─── Clients & Assignments ───────────────────────────────────────────────
  getClients(teamId: string) {
    return apiClient.get<ApiResponse<TeamClient[]>>(TEAM_ENDPOINTS.GET_CLIENTS(teamId));
  },

  linkClient(teamId: string, clientId: string) {
    return apiClient.post<ApiResponse<null>>(TEAM_ENDPOINTS.LINK_CLIENT(teamId), { clientId });
  },

  unlinkClient(teamId: string, clientId: string) {
    return apiClient.delete<ApiResponse<null>>(TEAM_ENDPOINTS.UNLINK_CLIENT(teamId, clientId));
  },

  assignClient(teamId: string, userId: string, clientId: string) {
    return apiClient.post<ApiResponse<null>>(TEAM_ENDPOINTS.ASSIGN_CLIENT(teamId, userId, clientId), {});
  },

  unassignClient(teamId: string, userId: string, clientId: string) {
    return apiClient.delete<ApiResponse<null>>(TEAM_ENDPOINTS.UNASSIGN_CLIENT(teamId, userId, clientId));
  },
};
