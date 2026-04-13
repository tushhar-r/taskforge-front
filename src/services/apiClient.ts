import { STORAGE_KEYS } from '@/constants';
import type { ApiError } from '@/types';

// ─── Config ────────────────────────────────────────────────────────────────────

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

// ─── Types ─────────────────────────────────────────────────────────────────────

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestOptions<TBody = unknown> {
  method?: HttpMethod;
  body?: TBody;
  headers?: Record<string, string>;
  /** Skip attaching the Authorization header (e.g., login / register) */
  skipAuth?: boolean;
}

// ─── Error ─────────────────────────────────────────────────────────────────────

export class ApiClientError extends Error {
  statusCode: number;
  errors?: Record<string, string[]>;

  constructor({ message, statusCode, errors }: ApiError) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

// ─── Token helpers ─────────────────────────────────────────────────────────────

function getToken(): string | null {
  return localStorage.getItem(STORAGE_KEYS.TOKEN);
}

function buildHeaders(
  skipAuth: boolean,
  extra: Record<string, string> = {}
): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...extra,
  };

  if (!skipAuth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
}

// ─── Auto-logout on 401 ────────────────────────────────────────────────────────

function handleUnauthorized(): void {
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
  // Reload to the login page; the router guards handle the redirect.
  window.location.href = '/login';
}

// ─── Core request ──────────────────────────────────────────────────────────────

async function request<TResponse, TBody = unknown>(
  endpoint: string,
  options: RequestOptions<TBody> = {}
): Promise<TResponse> {
  const { method = 'GET', body, headers: extraHeaders = {}, skipAuth = false } = options;

  const url = `${BASE_URL}${endpoint}`;

  const fetchOptions: RequestInit = {
    method,
    headers: buildHeaders(skipAuth, extraHeaders),
  };

  if (body !== undefined) {
    fetchOptions.body = JSON.stringify(body);
  }

  let response: Response;

  try {
    response = await fetch(url, fetchOptions);
  } catch (networkError) {
    throw new ApiClientError({
      message: 'Network error — please check your connection.',
      statusCode: 0,
    });
  }

  // Auto-logout on expired / missing token (only for protected routes)
  if (response.status === 401 && !skipAuth) {
    handleUnauthorized();
    throw new ApiClientError({
      message: 'Session expired. Please log in again.',
      statusCode: 401,
    });
  }

  // Parse body (may be empty on 204 No Content)
  let json: unknown = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    json = await response.json();
  }

  if (!response.ok) {
    const errorBody = json as any;
    const backendError = errorBody?.error;
    throw new ApiClientError({
      message: backendError?.message ?? errorBody?.message ?? `Request failed with status ${response.status}`,
      statusCode: response.status,
      errors: backendError?.details ?? errorBody?.errors,
    });
  }

  return json as TResponse;
}

// ─── Public API ────────────────────────────────────────────────────────────────

export const apiClient = {
  get<TResponse>(endpoint: string, options?: Omit<RequestOptions, 'method' | 'body'>) {
    return request<TResponse>(endpoint, { ...options, method: 'GET' });
  },

  post<TResponse, TBody = unknown>(
    endpoint: string,
    body: TBody,
    options?: Omit<RequestOptions<TBody>, 'method' | 'body'>
  ) {
    return request<TResponse, TBody>(endpoint, { ...options, method: 'POST', body });
  },

  patch<TResponse, TBody = unknown>(
    endpoint: string,
    body: TBody,
    options?: Omit<RequestOptions<TBody>, 'method' | 'body'>
  ) {
    return request<TResponse, TBody>(endpoint, { ...options, method: 'PATCH', body });
  },

  put<TResponse, TBody = unknown>(
    endpoint: string,
    body: TBody,
    options?: Omit<RequestOptions<TBody>, 'method' | 'body'>
  ) {
    return request<TResponse, TBody>(endpoint, { ...options, method: 'PUT', body });
  },

  delete<TResponse>(endpoint: string, options?: Omit<RequestOptions, 'method' | 'body'>) {
    return request<TResponse>(endpoint, { ...options, method: 'DELETE' });
  },
} as const;
