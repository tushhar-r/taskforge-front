import type { ReactNode } from 'react';
import { EmptyState } from './EmptyState';

export interface Column<T> {
  header: string;
  accessor?: keyof T;
  cell?: (item: T) => ReactNode;
  className?: string;
  width?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  isLoading?: boolean;
  onRowClick?: (item: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: { label: string; onClick: () => void };
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  isLoading,
  onRowClick,
  emptyTitle = 'No records found',
  emptyDescription,
  emptyAction,
}: DataTableProps<T>) {
  if (isLoading) {
    return (
      <div className="w-full animate-pulse space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 w-full rounded-lg bg-slate-800/50" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-925 shadow-card">
      <table className="w-full text-left font-body text-sm text-slate-300">
        <thead className="bg-slate-900/50 text-xs uppercase tracking-wider text-slate-500">
          <tr>
            {columns.map((col, idx) => (
              <th
                key={idx}
                className={['px-6 py-4 font-semibold', col.className, col.width].filter(Boolean).join(' ')}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800 border-t border-slate-800">
          {data.map((item) => (
            <tr
              key={keyExtractor(item)}
              onClick={() => onRowClick?.(item)}
              className={[
                'group transition-colors duration-200',
                onRowClick ? 'cursor-pointer hover:bg-slate-800/50' : '',
              ].filter(Boolean).join(' ')}
            >
              {columns.map((col, idx) => (
                <td
                  key={idx}
                  className={['px-6 py-4', col.className].filter(Boolean).join(' ')}
                >
                  {col.cell ? col.cell(item) : col.accessor ? String(item[col.accessor]) : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
