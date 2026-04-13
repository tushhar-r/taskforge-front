import { useState, useCallback } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui';
import { StatsBar } from '@/features/tasks/components/StatsBar';
import { TaskList } from '@/features/tasks/components/TaskList';
import { TaskFiltersBar } from '@/features/tasks/components/TaskFiltersBar';
import { TaskFormModal } from '@/features/tasks/components/TaskFormModal';
import { DeleteConfirmModal } from '@/features/tasks/components/DeleteConfirmModal';
import { useTasks } from '@/features/tasks/hooks/useTasks';
import { useAuth } from '@/context/AuthContext';
import type { CreateTaskPayload, Task, TaskFilters } from '@/types';

export default function DashboardPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<TaskFilters>({});
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const { tasks, total, isLoading, isSubmitting, createTask, updateTask, deleteTask } =
    useTasks(filters);

  const handleCreate = useCallback(
    async (payload: CreateTaskPayload) => {
      await createTask(payload);
    },
    [createTask]
  );

  const handleEdit = useCallback(
    async (payload: CreateTaskPayload) => {
      if (!editTask) return;
      await updateTask(editTask.id, payload);
    },
    [editTask, updateTask]
  );

  const handleStatusChange = useCallback(
    async (id: string, status: Task['status']) => {
      await updateTask(id, { status });
    },
    [updateTask]
  );

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    await deleteTask(deleteTarget.id);
    setDeleteTarget(null);
  }, [deleteTarget, deleteTask]);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <DashboardLayout
      title={`${greeting}, ${user?.name?.split(' ')[0] ?? 'there'} 👋`}
      actions={
        <Button
          onClick={() => setIsCreateOpen(true)}
          size="sm"
          leftIcon={
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
        >
          New Task
        </Button>
      }
    >
      <StatsBar tasks={tasks} isLoading={isLoading} />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-400 font-display uppercase tracking-widest">
            {isLoading ? 'Tasks' : `${total} Task${total !== 1 ? 's' : ''}`}
          </h2>
        </div>

        <TaskFiltersBar filters={filters} onChange={setFilters} />

        <TaskList
          tasks={tasks}
          isLoading={isLoading}
          filters={filters}
          onEdit={task => setEditTask(task)}
          onDelete={id => {
            const t = tasks.find(t => t.id === id);
            if (t) setDeleteTarget(t);
          }}
          onStatusChange={handleStatusChange}
          onCreateFirst={() => setIsCreateOpen(true)}
        />
      </div>

      {/* Create modal */}
      <TaskFormModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreate}
        isSubmitting={isSubmitting}
      />

      {/* Edit modal */}
      <TaskFormModal
        isOpen={!!editTask}
        onClose={() => setEditTask(null)}
        onSubmit={handleEdit}
        task={editTask}
        isSubmitting={isSubmitting}
      />

      {/* Delete confirm */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isSubmitting={isSubmitting}
        taskTitle={deleteTarget?.title}
      />
    </DashboardLayout>
  );
}
