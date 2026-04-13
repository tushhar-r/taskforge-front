import { useEffect, useState } from 'react';
import type { CreateTaskPayload, Task, TaskPriority, TaskStatus } from '@/types';
import { Modal, Button, Input, Textarea, Select, ErrorMessage } from '@/components/ui';
import { useForm } from '@/hooks/useForm';
import { validators } from '@/utils';
import { ApiClientError } from '@/services/apiClient';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateTaskPayload) => Promise<unknown>;
  task?: Task | null;
  isSubmitting?: boolean;
}

const STATUS_OPTIONS = [
  { label: 'To Do',       value: 'todo' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Done',        value: 'done' },
];

const PRIORITY_OPTIONS = [
  { label: 'Low',    value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High',   value: 'high' },
];

const VALIDATION = {
  title: validators.required('Title'),
};

export function TaskFormModal({
  isOpen,
  onClose,
  onSubmit,
  task,
  isSubmitting = false,
}: TaskFormModalProps) {
  const isEdit = !!task;
  const [serverError, setServerError] = useState<string | null>(null);

  const { values, errors, touched, handleChange, handleBlur, validate, reset, setValue } =
    useForm(
      {
        title:       task?.title       ?? '',
        description: task?.description ?? '',
        status:      task?.status      ?? 'todo',
        priority:    task?.priority    ?? 'medium',
        dueDate:     task?.dueDate     ? task.dueDate.slice(0, 10) : '',
        tags:        task?.tags?.join(', ') ?? '',
      },
      VALIDATION
    );

  // Sync form values when task changes
  useEffect(() => {
    if (task) {
      setValue('title',       task.title);
      setValue('description', task.description ?? '');
      setValue('status',      task.status);
      setValue('priority',    task.priority);
      setValue('dueDate',     task.dueDate ? task.dueDate.slice(0, 10) : '');
      setValue('tags',        task.tags?.join(', ') ?? '');
    } else {
      reset();
    }
  }, [task]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    const payload: CreateTaskPayload = {
      title:    values.title,
      status:   values.status as TaskStatus,
      priority: values.priority as TaskPriority,
      ...(values.description && { description: values.description }),
      ...(values.dueDate     && { dueDate: values.dueDate }),
      ...(values.tags        && { tags: values.tags.split(',').map(t => t.trim()).filter(Boolean) }),
    };

    try {
      await onSubmit(payload);
      reset();
      onClose();
    } catch (err) {
      setServerError(
        err instanceof ApiClientError ? err.message : 'Failed to save task. Try again.'
      );
    }
  }

  function handleClose() {
    reset();
    setServerError(null);
    onClose();
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEdit ? 'Edit task' : 'New task'}
      description={isEdit ? 'Update task details below.' : 'Fill in the details for your new task.'}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="task-form"
            isLoading={isSubmitting}
          >
            {isEdit ? 'Save changes' : 'Create task'}
          </Button>
        </>
      }
    >
      <form id="task-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <ErrorMessage message={serverError} />

        <Input
          name="title"
          label="Title"
          placeholder="e.g. Implement user authentication"
          value={values.title}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched.title ? errors.title : undefined}
          autoFocus
        />

        <Textarea
          name="description"
          label="Description"
          placeholder="Add more context or acceptance criteria…"
          value={values.description}
          onChange={handleChange}
          onBlur={handleBlur}
        />

        <div className="grid grid-cols-2 gap-3">
          <Select
            name="status"
            label="Status"
            options={STATUS_OPTIONS}
            value={values.status}
            onChange={handleChange}
          />
          <Select
            name="priority"
            label="Priority"
            options={PRIORITY_OPTIONS}
            value={values.priority}
            onChange={handleChange}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            name="dueDate"
            type="date"
            label="Due date"
            value={values.dueDate}
            onChange={handleChange}
          />
          <Input
            name="tags"
            label="Tags"
            placeholder="auth, api, backend"
            hint="Comma-separated"
            value={values.tags}
            onChange={handleChange}
          />
        </div>
      </form>
    </Modal>
  );
}
