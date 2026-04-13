import { useState, useCallback } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui';
import { TaskList } from '@/features/tasks/components/TaskList';
import { TaskFiltersBar } from '@/features/tasks/components/TaskFiltersBar';
import { TaskFormModal } from '@/features/tasks/components/TaskFormModal';
import { DeleteConfirmModal } from '@/features/tasks/components/DeleteConfirmModal';
import { useTasks } from '@/features/tasks/hooks/useTasks';
import type { CreateTaskPayload, Task, TaskFilters } from '@/types';

export default function TasksPage() {
  const [filters, setFilters] = useState<TaskFilters>({});
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const { tasks, total, isLoading, isSubmitting, createTask, updateTask, deleteTask } =
    useTasks(filters);

  const handleCreate = useCallback(
    async (payload: CreateTaskPayload) => createTask(payload),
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
    async (id: string, status: Task['status']) => updateTask(id, { status }),
    [updateTask]
  );

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    await deleteTask(deleteTarget.id);
    setDeleteTarget(null);
  }, [deleteTarget, deleteTask]);

  return (
    <DashboardLayout
      title="Tasks"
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
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500 font-body">
            {isLoading ? 'Loading…' : `${total} task${total !== 1 ? 's' : ''} found`}
          </p>
        </div>

        <TaskFiltersBar filters={filters} onChange={setFilters} />

        <TaskList
          tasks={tasks}
          isLoading={isLoading}
          filters={filters}
          onEdit={setEditTask}
          onDelete={id => {
            const t = tasks.find(t => t.id === id);
            if (t) setDeleteTarget(t);
          }}
          onStatusChange={handleStatusChange}
          onCreateFirst={() => setIsCreateOpen(true)}
        />
      </div>

      <TaskFormModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreate}
        isSubmitting={isSubmitting}
      />

      <TaskFormModal
        isOpen={!!editTask}
        onClose={() => setEditTask(null)}
        onSubmit={handleEdit}
        task={editTask}
        isSubmitting={isSubmitting}
      />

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
