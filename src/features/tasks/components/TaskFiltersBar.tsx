import { useCallback, useState } from 'react';
import type { TaskFilters } from '@/types';
import { TASK_STATUS_LABELS } from '@/constants';
import { classNames } from '@/utils';
import { Input } from '@/components/ui';

interface TaskFiltersBarProps {
  filters: TaskFilters;
  onChange: (f: TaskFilters) => void;
}

const STATUS_TABS = Object.entries(TASK_STATUS_LABELS) as [string, string][];

const PRIORITY_OPTIONS = [
  { label: 'All',    value: 'all' },
  { label: 'High',   value: 'high' },
  { label: 'Medium', value: 'medium' },
  { label: 'Low',    value: 'low' },
];

export function TaskFiltersBar({ filters, onChange }: TaskFiltersBarProps) {
  const [searchValue, setSearchValue] = useState(filters.search ?? '');

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchValue(value);
      onChange({ ...filters, search: value || undefined });
    },
    [filters, onChange]
  );

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Status tabs */}
      <div className="flex items-center gap-1 rounded-lg bg-slate-800/60 p-1">
        {STATUS_TABS.map(([value, label]) => (
          <button
            key={value}
            onClick={() =>
              onChange({ ...filters, status: value === 'all' ? undefined : (value as TaskFilters['status']) })
            }
            className={classNames(
              'rounded-md px-3 py-1.5 text-xs font-semibold font-display transition-all duration-150',
              (filters.status ?? 'all') === value
                ? 'bg-slate-700 text-slate-100 shadow-sm'
                : 'text-slate-500 hover:text-slate-300'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        {/* Priority filter */}
        <div className="flex items-center gap-1 rounded-lg bg-slate-800/60 p-1">
          {PRIORITY_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() =>
                onChange({
                  ...filters,
                  priority: opt.value === 'all' ? undefined : (opt.value as TaskFilters['priority']),
                })
              }
              className={classNames(
                'rounded-md px-2.5 py-1.5 text-xs font-semibold font-display transition-all duration-150',
                (filters.priority ?? 'all') === opt.value
                  ? 'bg-slate-700 text-slate-100 shadow-sm'
                  : 'text-slate-500 hover:text-slate-300'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="w-52">
          <Input
            name="search"
            placeholder="Search tasks…"
            value={searchValue}
            onChange={handleSearchChange}
            leftIcon={
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3" />
                <path d="M9.5 9.5l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            }
          />
        </div>
      </div>
    </div>
  );
}
