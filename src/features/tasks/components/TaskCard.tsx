import type { Task } from '@/types';
import {
  TASK_STATUS_COLORS,
  TASK_PRIORITY_COLORS,
  TASK_STATUS_LABELS,
  TASK_PRIORITY_LABELS,
} from '@/constants';
import { formatRelativeTime, classNames } from '@/utils';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Task['status']) => void;
}

const PRIORITY_ICONS: Record<Task['priority'], React.ReactNode> = {
  low: (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M6 2v8M2 7l4 3 4-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  medium: (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M2 6h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M2 3h8M2 9h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.4" />
    </svg>
  ),
  high: (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M6 10V2M2 5l4-3 4 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

export function TaskCard({ task, onEdit, onDelete, onStatusChange }: TaskCardProps) {

  return (
    <div
      className={classNames(
        'group relative rounded-xl border border-slate-800/80 bg-slate-900/60 p-4',
        'transition-all duration-200 hover:border-slate-700 hover:shadow-card-hover hover:bg-slate-900',
        'animate-slide-up cursor-pointer'
      )}
      onClick={() => onEdit(task)}
    >
      {/* Top row: status badge + priority + actions */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div 
          className="relative isolate shrink-0 cursor-pointer"
          onClick={e => e.stopPropagation()}
          title="Change status"
        >
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task.id, e.target.value as Task['status'])}
            className={classNames(
              'appearance-none cursor-pointer rounded-full border border-transparent px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase',
              'pr-5 transition-all duration-150',
              TASK_STATUS_COLORS[task.status],
              'hover:ring-2 hover:ring-slate-700/80 focus:outline-none focus:ring-2 focus:ring-forge-500/60'
            )}
          >
            {Object.entries(TASK_STATUS_LABELS).map(([val, label]) => {
              if (val === 'all') return null;
              return (
                <option key={val} value={val} className="bg-slate-800 text-slate-100 uppercase tracking-widest text-[10px]">
                  {label}
                </option>
              );
            })}
          </select>
          {/* Chevron */}
          <div className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 opacity-70">
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
              <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={classNames(
              'flex items-center gap-1 text-[11px] font-medium font-body',
              TASK_PRIORITY_COLORS[task.priority]
            )}
          >
            {PRIORITY_ICONS[task.priority]}
            {TASK_PRIORITY_LABELS[task.priority]}
          </span>

          {/* Action buttons — visible on hover */}
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5 ml-1">
            <button
              onClick={e => { e.stopPropagation(); onEdit(task); }}
              className="p-1 rounded text-slate-500 hover:text-slate-300 transition-colors"
              title="Edit task"
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M9 2l2 2-7 7H2V9l7-7z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              onClick={e => { e.stopPropagation(); onDelete(task.id); }}
              className="p-1 rounded text-slate-500 hover:text-rose-400 transition-colors"
              title="Delete task"
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M2 3.5h9M5 3.5V2.5h3v1M4 3.5l.5 7h4l.5-7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Title */}
      <h3
        className={classNames(
          'text-sm font-semibold font-body leading-snug',
          task.status === 'done' ? 'line-through text-slate-500' : 'text-slate-100'
        )}
      >
        {task.title}
      </h3>

      {/* Description */}
      {task.description && (
        <p className="mt-1.5 text-xs text-slate-500 font-body line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {task.tags.slice(0, 3).map(tag => (
            <span
              key={tag}
              className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between">
        {task.dueDate && (
          <span className="text-[11px] text-slate-600 font-body flex items-center gap-1">
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
              <rect x="1" y="2" width="9" height="8" rx="1" stroke="currentColor" strokeWidth="1.2" />
              <path d="M4 1v2M7 1v2M1 5h9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
        <span className="ml-auto text-[11px] text-slate-700 font-body">
          {formatRelativeTime(task.updatedAt)}
        </span>
      </div>
    </div>
  );
}
