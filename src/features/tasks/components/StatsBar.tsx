import type { Task } from '@/types';
import { classNames } from '@/utils';

interface StatsBarProps {
  tasks: Task[];
  isLoading: boolean;
}

export function StatsBar({ tasks, isLoading }: StatsBarProps) {
  const todo        = tasks.filter(t => t.status === 'todo').length;
  const inProgress  = tasks.filter(t => t.status === 'in_progress').length;
  const done        = tasks.filter(t => t.status === 'done').length;
  const high        = tasks.filter(t => t.priority === 'high').length;

  const stats = [
    {
      label: 'To Do',
      value: todo,
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="1.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" />
          <rect x="9.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" />
          <rect x="1.5" y="9.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" />
          <rect x="9.5" y="9.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      ),
      color: 'text-slate-400',
      bg: 'bg-slate-800/60',
    },
    {
      label: 'In Progress',
      value: inProgress,
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3" />
          <path d="M8 4v4l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      ),
      color: 'text-forge-400',
      bg: 'bg-forge-900/30',
    },
    {
      label: 'Completed',
      value: done,
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3" />
          <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      color: 'text-emerald-400',
      bg: 'bg-emerald-900/20',
    },
    {
      label: 'High Priority',
      value: high,
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 2v8M4 6l4-4 4 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="8" cy="13" r="1" fill="currentColor" />
        </svg>
      ),
      color: 'text-rose-400',
      bg: 'bg-rose-900/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      {stats.map(stat => (
        <div
          key={stat.label}
          className="rounded-xl border border-slate-800/60 bg-slate-900/40 px-4 py-4 flex items-center gap-3"
        >
          <div className={classNames('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', stat.bg, stat.color)}>
            {stat.icon}
          </div>
          <div>
            <div className={classNames(
              'text-2xl font-bold font-display leading-none',
              isLoading ? 'text-slate-700' : stat.color
            )}>
              {isLoading ? '—' : stat.value}
            </div>
            <div className="text-xs text-slate-500 font-body mt-0.5">{stat.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
