import { forwardRef, type SelectHTMLAttributes } from 'react';
import { classNames } from '@/utils';
import type { SelectOption } from '@/types';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
  fullWidth?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, options, placeholder, fullWidth = true, className, id, ...rest },
  ref
) {
  const inputId = id ?? rest.name;

  return (
    <div className={classNames('flex flex-col gap-1.5', fullWidth && 'w-full')}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold uppercase tracking-widest text-slate-400 font-display"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={inputId}
          className={classNames(
            'h-10 w-full appearance-none rounded-lg border bg-slate-800/80 px-3 pr-8 text-sm text-slate-100',
            'font-body cursor-pointer',
            'transition-all duration-150',
            'focus:outline-none focus:ring-2 focus:ring-forge-500/60 focus:border-forge-500/60',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error
              ? 'border-rose-500/60'
              : 'border-slate-700/60 hover:border-slate-600',
            className
          )}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {/* Chevron icon */}
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      {error && <p className="text-xs text-rose-400 font-body">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-500 font-body">{hint}</p>}
    </div>
  );
});
