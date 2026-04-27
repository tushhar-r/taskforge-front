import { apiClient } from './apiClient';
import { ROLE_ENDPOINTS } from '@/constants';
import type { ApiResponse, SanitizedRole, CreateRolePayload, UpdateRolePayload } from '@/types';

export const roleService = {
  getAll() {
    return apiClient.get<ApiResponse<SanitizedRole[]>>(ROLE_ENDPOINTS.GET_ALL);
  },

  getById(id: string) {
    return apiClient.get<ApiResponse<SanitizedRole>>(ROLE_ENDPOINTS.GET_BY_ID(id));
  },

  create(payload: CreateRolePayload) {
    return apiClient.post<ApiResponse<SanitizedRole>>(ROLE_ENDPOINTS.CREATE, payload);
  },

  update(id: string, payload: UpdateRolePayload) {
    return apiClient.put<ApiResponse<SanitizedRole>>(ROLE_ENDPOINTS.UPDATE(id), payload);
  },

  delete(id: string) {
    return apiClient.delete<ApiResponse<null>>(ROLE_ENDPOINTS.DELETE(id));
  },
};
