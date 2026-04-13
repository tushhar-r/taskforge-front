import { apiClient } from './apiClient';
import { AUTH_ENDPOINTS } from '@/constants';
import type { AuthCredentials, AuthResponse, RegisterCredentials, User, ApiResponse } from '@/types';

export const authService = {
  async login(credentials: AuthCredentials): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>(
      AUTH_ENDPOINTS.LOGIN,
      credentials,
      { skipAuth: true }
    );
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>(
      AUTH_ENDPOINTS.REGISTER,
      credentials,
      { skipAuth: true }
    );
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get<ApiResponse<User>>(AUTH_ENDPOINTS.ME);
    return res.data;
  },

  async logout(): Promise<void> {
    // Best-effort server-side invalidation; we clear local state regardless.
    try {
      await apiClient.post<void>(AUTH_ENDPOINTS.LOGOUT, {});
    } catch {
      // Swallow — local state cleared by caller
    }
  },
} as const;
