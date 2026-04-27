import { useState, useCallback, useEffect } from 'react';
import { timesheetService } from '@/services/timesheetService';
import type { TimesheetEntry, PaginatedResponse, TimesheetFilters, CreateTimesheetPayload, UpdateTimesheetPayload } from '@/types';

export function useMyTimesheets(filters?: TimesheetFilters) {
  const [data, setData] = useState<PaginatedResponse<TimesheetEntry> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const strFilters = JSON.stringify(filters);

  const fetchMyTimesheets = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await timesheetService.getMine(filters) as any;
      // Backend returns { success, data: [...], meta: {}, message } — flat structure
      setData({ data: res.data, meta: res.meta });
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch timesheets'));
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strFilters]);

  useEffect(() => {
    void fetchMyTimesheets();
  }, [fetchMyTimesheets]);

  return { data, isLoading, error, refetch: fetchMyTimesheets };
}

export function useTeamTimesheets(teamId?: string, filters?: TimesheetFilters) {
  const [data, setData] = useState<PaginatedResponse<TimesheetEntry> | null>(null);
  const [isLoading, setIsLoading] = useState(!!teamId);
  const [error, setError] = useState<Error | null>(null);

  const strFilters = JSON.stringify(filters);

  const fetchTeamTimesheets = useCallback(async () => {
    if (!teamId) {
      setData(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await timesheetService.getTeamEntries(teamId, filters) as any;
      // Backend returns { success, data: [...], meta: {}, message } — flat structure
      setData({ data: res.data, meta: res.meta });
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch team timesheets'));
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId, strFilters]);

  useEffect(() => {
    void fetchTeamTimesheets();
  }, [fetchTeamTimesheets]);

  return { data, isLoading, error, refetch: fetchTeamTimesheets };
}

export function useCreateTimesheet() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = async (payload: CreateTimesheetPayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await timesheetService.create(payload);
      return res.data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to create timesheet');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
}

export function useUpdateTimesheet() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = async (id: string, payload: UpdateTimesheetPayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await timesheetService.update(id, payload);
      return res.data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to update timesheet');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
}

export function useTimesheetMutations() {
  const [isLoading, setIsLoading] = useState(false);

  const wrapMethod = <TArgs extends any[], TRet>(
    method: (...args: TArgs) => Promise<TRet>
  ) => async (...args: TArgs): Promise<TRet> => {
    setIsLoading(true);
    try {
      return await method(...args);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    submit: wrapMethod((id: string) => timesheetService.submit(id)),
    delete: wrapMethod((id: string) => timesheetService.delete(id)),
    exportTeamEntries: wrapMethod((teamId: string, filters?: any) => timesheetService.exportTeamEntries(teamId, filters)),
  };
}
