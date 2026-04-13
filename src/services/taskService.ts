import { apiClient } from './apiClient';
import { TASK_ENDPOINTS } from '@/constants';
import type {
  ApiResponse,
  CreateTaskPayload,
  PaginatedResponse,
  Task,
  TaskFilters,
  UpdateTaskPayload,
} from '@/types';

function buildTaskQuery(filters?: TaskFilters): string {
  const params = new URLSearchParams();
  if (filters?.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters?.priority && filters.priority !== 'all') params.set('priority', filters.priority);
  if (filters?.search) params.set('search', filters.search);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const taskService = {
  async getAll(filters?: TaskFilters): Promise<PaginatedResponse<Task>> {
    const query = buildTaskQuery(filters);
    const res = await apiClient.get<ApiResponse<Task[]>>(`${TASK_ENDPOINTS.GET_ALL}${query}`);
    return { 
      data: res.data, 
      total: res.meta?.total || 0,
      page: res.meta?.page || 1,
      limit: res.meta?.limit || 10,
      totalPages: res.meta?.totalPages || 1
    };
  },

  async getById(id: string): Promise<Task> {
    const res = await apiClient.get<ApiResponse<Task>>(TASK_ENDPOINTS.GET_BY_ID(id));
    return res.data;
  },

  async create(payload: CreateTaskPayload): Promise<ApiResponse<Task>> {
    return apiClient.post<ApiResponse<Task>>(TASK_ENDPOINTS.CREATE, payload);
  },

  async update(id: string, payload: UpdateTaskPayload): Promise<ApiResponse<Task>> {
    return apiClient.put<ApiResponse<Task>>(TASK_ENDPOINTS.UPDATE(id), payload);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(TASK_ENDPOINTS.DELETE(id));
  },
} as const;
