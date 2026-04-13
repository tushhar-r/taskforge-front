import type { Task, TaskFilters } from '@/types';
import { TaskCard } from './TaskCard';
import { EmptyState, Loader } from '@/components/ui';

interface TaskListProps {
  tasks: Task[];
  isLoading: boolean;
  filters: TaskFilters;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Task['status']) => void;
  onCreateFirst: () => void;
}

export function TaskList({
  tasks,
  isLoading,
  filters,
  onEdit,
  onDelete,
  onStatusChange,
  onCreateFirst,
}: TaskListProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader size="md" className="text-forge-500" />
        <p className="text-sm text-slate-600 font-body">Fetching tasks…</p>
      </div>
    );
  }

  const hasActiveFilters = !!(filters.status || filters.priority || filters.search);

  if (tasks.length === 0) {
    return hasActiveFilters ? (
      <EmptyState
        title="No matching tasks"
        description="Try adjusting your filters or search query."
        icon={
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5" />
            <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M8 11h6M11 8v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        }
      />
    ) : (
      <EmptyState
        title="No tasks yet"
        description="Create your first task to get started tracking work."
        action={{ label: '+ New Task', onClick: onCreateFirst }}
        icon={
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M12 12v4M10 14h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
      {tasks.map((task, i) => (
        <div
          key={task.id}
          style={{ animationDelay: `${i * 40}ms` }}
        >
          <TaskCard
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
          />
        </div>
      ))}
    </div>
  );
}
