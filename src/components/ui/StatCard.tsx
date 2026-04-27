import type { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: {
    value: number; // percentage
    isPositive: boolean;
  };
}

export function StatCard({ title, value, icon, trend }: StatCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-925 p-6 shadow-card transition-all hover:shadow-card-hover group">
      {/* Decorative gradient orb */}
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-forge-500/10 blur-3xl transition-all duration-500 group-hover:bg-forge-500/20" />
      
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400 font-display uppercase tracking-wide">
            {title}
          </p>
          <div className="mt-2 flex items-baseline gap-3">
            <p className="text-3xl font-bold text-slate-100 font-display tracking-tight">
              {value}
            </p>
            {trend && (
              <span className={[
                'text-xs font-semibold px-2 py-0.5 rounded-full',
                trend.isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
              ].join(' ')}>
                {trend.isPositive ? '+' : '-'}{Math.abs(trend.value)}%
              </span>
            )}
          </div>
        </div>
        
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-forge-400 shadow-glow">
          {icon}
        </div>
      </div>
    </div>
  );
}
