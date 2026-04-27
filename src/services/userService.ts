import { apiClient } from './apiClient';
import { USER_ENDPOINTS } from '@/constants';
import type { ApiResponse, User, CreateUserPayload, UpdateUserPayload } from '@/types';

export const userService = {
  getAll(params?: { page?: number; limit?: number }) {
    const query = new URLSearchParams();
    if (params?.page)  query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiClient.get<ApiResponse<User[]>>(`${USER_ENDPOINTS.GET_ALL}${qs}`);
  },

  getById(id: string) {
    return apiClient.get<ApiResponse<User>>(USER_ENDPOINTS.GET_BY_ID(id));
  },

  create(payload: CreateUserPayload) {
    return apiClient.post<ApiResponse<User>>(USER_ENDPOINTS.CREATE, payload);
  },

  update(id: string, payload: UpdateUserPayload) {
    return apiClient.put<ApiResponse<User>>(USER_ENDPOINTS.UPDATE(id), payload);
  },

  delete(id: string) {
    return apiClient.delete<ApiResponse<null>>(USER_ENDPOINTS.DELETE(id));
  },
};
