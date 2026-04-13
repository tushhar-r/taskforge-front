import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { classNames } from '@/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, leftIcon, rightIcon, fullWidth = true, className, id, ...rest },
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
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={classNames(
            'h-10 w-full rounded-lg border bg-slate-800/80 px-3 text-sm text-slate-100',
            'placeholder:text-slate-600 font-body',
            'transition-all duration-150',
            'focus:outline-none focus:ring-2 focus:ring-forge-500/60 focus:border-forge-500/60',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error
              ? 'border-rose-500/60 focus:ring-rose-500/40'
              : 'border-slate-700/60 hover:border-slate-600',
            leftIcon ? 'pl-9' : '',
            rightIcon ? 'pr-9' : '',
            className
          )}
          {...rest}
        />
        {rightIcon && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
            {rightIcon}
          </span>
        )}
      </div>
      {error && <p className="text-xs text-rose-400 font-body">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-500 font-body">{hint}</p>}
    </div>
  );
});
