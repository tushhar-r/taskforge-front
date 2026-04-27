import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  breadcrumbs?: { label: string; to?: string }[];
}

export function PageHeader({ title, subtitle, actions, breadcrumbs }: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
      <div>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="mb-2 flex items-center gap-2 text-sm text-slate-500 font-body">
            {breadcrumbs.map((crumb, i) => (
              <div key={i} className="flex items-center gap-2">
                {crumb.to ? (
                  <a href={crumb.to} className="hover:text-forge-400 transition-colors">{crumb.label}</a>
                ) : (
                  <span className="text-slate-300">{crumb.label}</span>
                )}
                {i < breadcrumbs.length - 1 && <span>/</span>}
              </div>
            ))}
          </nav>
        )}
        <h1 className="text-3xl font-bold text-slate-100 font-display tracking-tight">{title}</h1>
        {subtitle && (
          <p className="mt-2 text-sm text-slate-400 font-body max-w-2xl">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
    </div>
  );
}
