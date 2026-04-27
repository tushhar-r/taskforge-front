import { useState, useCallback, useEffect } from 'react';
import { roleService } from '@/services/roleService';
import type { SanitizedRole, CreateRolePayload, UpdateRolePayload } from '@/types';

export function useRoles() {
  const [data, setData] = useState<SanitizedRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchRoles = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await roleService.getAll();
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch roles'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRoles();
  }, [fetchRoles]);

  return { data, isLoading, error, refetch: fetchRoles };
}

export function useCreateRole() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = async (payload: CreateRolePayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await roleService.create(payload);
      return res.data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to create role');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
}

export function useUpdateRole() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = async (id: string, payload: UpdateRolePayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await roleService.update(id, payload);
      return res.data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to update role');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
}

export function useDeleteRole() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await roleService.delete(id);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to delete role');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
}
