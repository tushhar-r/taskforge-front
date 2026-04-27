import { useState, useCallback, useEffect } from 'react';
import { teamService } from '@/services/teamService';
import type { Team, TeamMember, TeamClient, CreateTeamPayload, UpdateTeamPayload } from '@/types';

export function useTeams() {
  const [data, setData] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTeams = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await teamService.getAll();
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch teams'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTeams();
  }, [fetchTeams]);

  return { data, isLoading, error, refetch: fetchTeams };
}

export function useTeamMembers(teamId?: string) {
  const [data, setData] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(!!teamId);
  const [error, setError] = useState<Error | null>(null);

  const fetchMembers = useCallback(async () => {
    if (!teamId) {
      setData([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await teamService.getMembers(teamId);
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch team members'));
    } finally {
      setIsLoading(false);
    }
  }, [teamId]);

  useEffect(() => {
    void fetchMembers();
  }, [fetchMembers]);

  return { data, isLoading, error, refetch: fetchMembers };
}

export function useTeamClients(teamId?: string) {
  const [data, setData] = useState<TeamClient[]>([]);
  const [isLoading, setIsLoading] = useState(!!teamId);
  const [error, setError] = useState<Error | null>(null);

  const fetchClients = useCallback(async () => {
    if (!teamId) {
      setData([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await teamService.getClients(teamId);
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch team clients'));
    } finally {
      setIsLoading(false);
    }
  }, [teamId]);

  useEffect(() => {
    void fetchClients();
  }, [fetchClients]);

  return { data, isLoading, error, refetch: fetchClients };
}

export function useCreateTeam() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = async (payload: CreateTeamPayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await teamService.create(payload);
      return res.data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to create team');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
}

export function useUpdateTeam() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = async (id: string, payload: UpdateTeamPayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await teamService.update(id, payload);
      return res.data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to update team');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
}

export function useDeleteTeam() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await teamService.delete(id);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to delete team');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { mutate, isLoading, error };
}

// Sub-mutations
export function useTeamMutations() {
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
    addMember: wrapMethod(teamService.addMember),
    removeMember: wrapMethod(teamService.removeMember),
    linkClient: wrapMethod(teamService.linkClient),
    unlinkClient: wrapMethod(teamService.unlinkClient),
    assignClient: wrapMethod(teamService.assignClient),
    unassignClient: wrapMethod(teamService.unassignClient),
  };
}
