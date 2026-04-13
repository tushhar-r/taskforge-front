import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { Button } from '@/components/ui';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
      <div className="relative mb-6">
        <span className="text-[120px] font-bold font-display text-slate-800 leading-none select-none">
          404
        </span>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forge-600/20 border border-forge-600/30">
            <svg className="w-8 h-8 text-forge-400" viewBox="0 0 24 24" fill="none">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
      <h1 className="text-2xl font-bold text-slate-100 font-display tracking-tight">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-slate-500 font-body max-w-xs">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to={ROUTES.DASHBOARD} className="mt-8">
        <Button>Back to Dashboard</Button>
      </Link>
    </div>
  );
}
