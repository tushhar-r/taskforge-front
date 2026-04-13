import { useCallback, useEffect, useReducer } from 'react';
import { taskService } from '@/services/taskService';
import type { CreateTaskPayload, Task, TaskFilters, UpdateTaskPayload } from '@/types';

// ─── State ─────────────────────────────────────────────────────────────────────

interface TasksState {
  tasks: Task[];
  total: number;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
}

type TasksAction =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: { tasks: Task[]; total: number } }
  | { type: 'FETCH_ERROR'; payload: string }
  | { type: 'SUBMIT_START' }
  | { type: 'CREATE_SUCCESS'; payload: Task }
  | { type: 'UPDATE_SUCCESS'; payload: Task }
  | { type: 'DELETE_SUCCESS'; payload: string }
  | { type: 'SUBMIT_ERROR'; payload: string };

function tasksReducer(state: TasksState, action: TasksAction): TasksState {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, isLoading: false, tasks: action.payload.tasks, total: action.payload.total };
    case 'FETCH_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'SUBMIT_START':
      return { ...state, isSubmitting: true, error: null };
    case 'CREATE_SUCCESS':
      return { ...state, isSubmitting: false, tasks: [action.payload, ...state.tasks], total: state.total + 1 };
    case 'UPDATE_SUCCESS':
      return {
        ...state,
        isSubmitting: false,
        tasks: state.tasks.map(t => (t.id === action.payload.id ? action.payload : t)),
      };
    case 'DELETE_SUCCESS':
      return {
        ...state,
        isSubmitting: false,
        tasks: state.tasks.filter(t => t.id !== action.payload),
        total: state.total - 1,
      };
    case 'SUBMIT_ERROR':
      return { ...state, isSubmitting: false, error: action.payload };
    default:
      return state;
  }
}

// ─── Hook ──────────────────────────────────────────────────────────────────────

export function useTasks(filters?: TaskFilters) {
  const [state, dispatch] = useReducer(tasksReducer, {
    tasks: [],
    total: 0,
    isLoading: false,
    isSubmitting: false,
    error: null,
  });

  const fetchTasks = useCallback(async () => {
    dispatch({ type: 'FETCH_START' });
    try {
      const result = await taskService.getAll(filters);
      dispatch({ type: 'FETCH_SUCCESS', payload: { tasks: result.data, total: result.total } });
    } catch (err) {
      dispatch({ type: 'FETCH_ERROR', payload: err instanceof Error ? err.message : 'Failed to fetch tasks' });
    }
  }, [filters?.status, filters?.priority, filters?.search]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  const createTask = useCallback(async (payload: CreateTaskPayload) => {
    dispatch({ type: 'SUBMIT_START' });
    try {
      const { data } = await taskService.create(payload);
      dispatch({ type: 'CREATE_SUCCESS', payload: data });
      return data;
    } catch (err) {
      dispatch({ type: 'SUBMIT_ERROR', payload: err instanceof Error ? err.message : 'Failed to create task' });
      throw err;
    }
  }, []);

  const updateTask = useCallback(async (id: string, payload: UpdateTaskPayload) => {
    dispatch({ type: 'SUBMIT_START' });
    try {
      const { data } = await taskService.update(id, payload);
      dispatch({ type: 'UPDATE_SUCCESS', payload: data });
      return data;
    } catch (err) {
      dispatch({ type: 'SUBMIT_ERROR', payload: err instanceof Error ? err.message : 'Failed to update task' });
      throw err;
    }
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    dispatch({ type: 'SUBMIT_START' });
    try {
      await taskService.remove(id);
      dispatch({ type: 'DELETE_SUCCESS', payload: id });
    } catch (err) {
      dispatch({ type: 'SUBMIT_ERROR', payload: err instanceof Error ? err.message : 'Failed to delete task' });
      throw err;
    }
  }, []);

  return {
    ...state,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
  };
}
