import { apiClient } from './apiClient';
import { CLIENT_ENDPOINTS } from '@/constants';
import type { ApiResponse, Client, CreateClientPayload, UpdateClientPayload } from '@/types';

export const clientService = {
  getAll() {
    return apiClient.get<ApiResponse<Client[]>>(CLIENT_ENDPOINTS.GET_ALL);
  },

  getById(id: string) {
    return apiClient.get<ApiResponse<Client>>(CLIENT_ENDPOINTS.GET_BY_ID(id));
  },

  create(payload: CreateClientPayload) {
    return apiClient.post<ApiResponse<Client>>(CLIENT_ENDPOINTS.CREATE, payload);
  },

  update(id: string, payload: UpdateClientPayload) {
    return apiClient.put<ApiResponse<Client>>(CLIENT_ENDPOINTS.UPDATE(id), payload);
  },

  delete(id: string) {
    return apiClient.delete<ApiResponse<null>>(CLIENT_ENDPOINTS.DELETE(id));
  },
};
