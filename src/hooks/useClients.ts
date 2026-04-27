import { useState, useCallback, useEffect } from 'react';
import { clientService } from '@/services/clientService';
import type { Client, CreateClientPayload, UpdateClientPayload } from '@/types';

export function useClients() {
  const [data, setData] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchClients = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await clientService.getAll();
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch clients'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchClients();
  }, [fetchClients]);

  return { data, isLoading, error, refetch: fetchClients };
}

export function useCreateClient() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = async (payload: CreateClientPayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await clientService.create(payload);
      return res.data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to create client');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
}

export function useUpdateClient() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = async (id: string, payload: UpdateClientPayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await clientService.update(id, payload);
      return res.data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to update client');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
}

export function useDeleteClient() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await clientService.delete(id);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to delete client');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
}
