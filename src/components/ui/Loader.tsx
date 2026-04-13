import { classNames } from '@/utils';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}

const sizeMap = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-10 h-10',
};

export function Loader({ size = 'md', className, label }: LoaderProps) {
  return (
    <span
      role="status"
      aria-label={label ?? 'Loading…'}
      className={classNames('inline-flex items-center justify-center', className)}
    >
      <svg
        className={classNames('animate-spin text-current', sizeMap[size])}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-20"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
    </span>
  );
}

export function FullPageLoader() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-slate-950 gap-4">
      <div className="relative">
        <div className="w-12 h-12 rounded-xl bg-forge-600/20 flex items-center justify-center">
          <svg className="w-6 h-6 text-forge-400" viewBox="0 0 24 24" fill="none">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <Loader size="lg" className="absolute -inset-2 text-forge-500/40" />
      </div>
      <p className="text-sm text-slate-500 font-display tracking-widest uppercase animate-pulse">
        Loading
      </p>
    </div>
  );
}
