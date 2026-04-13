import type { ReactNode } from 'react';

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-925 border-r border-slate-800/60 flex-col items-center justify-center p-12">
        {/* Radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(100,114,245,0.08)_0%,transparent_70%)]" />
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(rgba(100,114,245,1) 1px, transparent 1px),
                             linear-gradient(90deg, rgba(100,114,245,1) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative z-10 max-w-sm text-center">
          {/* Logo mark */}
          <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-forge-600 shadow-glow-lg">
            <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="none">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-slate-100 font-display tracking-tight">
            Task<span className="text-forge-400">forge</span>
          </h2>
          <p className="mt-4 text-slate-400 font-body leading-relaxed">
            Precision task management for engineering teams that ship.
          </p>

          {/* Feature bullets */}
          <ul className="mt-10 space-y-3 text-left">
            {[
              'Streamlined task tracking across sprints',
              'Priority-based workload management',
              'Real-time status updates & collaboration',
            ].map(f => (
              <li key={f} className="flex items-center gap-3 text-sm text-slate-400 font-body">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forge-600/20 text-forge-400">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5L4 7L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right auth form panel */}
      <div className="flex flex-1 items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm animate-slide-up">{children}</div>
      </div>
    </div>
  );
}
