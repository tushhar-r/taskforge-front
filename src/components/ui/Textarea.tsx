import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { classNames } from '@/utils';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  fullWidth?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, fullWidth = true, className, id, ...rest },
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
      <textarea
        ref={ref}
        id={inputId}
        rows={4}
        className={classNames(
          'w-full rounded-lg border bg-slate-800/80 px-3 py-2.5 text-sm text-slate-100',
          'placeholder:text-slate-600 font-body resize-none',
          'transition-all duration-150',
          'focus:outline-none focus:ring-2 focus:ring-forge-500/60 focus:border-forge-500/60',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          error
            ? 'border-rose-500/60 focus:ring-rose-500/40'
            : 'border-slate-700/60 hover:border-slate-600',
          className
        )}
        {...rest}
      />
      {error && <p className="text-xs text-rose-400 font-body">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-500 font-body">{hint}</p>}
    </div>
  );
});
