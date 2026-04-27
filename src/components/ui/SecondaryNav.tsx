import { NavLink } from 'react-router-dom';
import { classNames } from '@/utils';

interface NavItem {
  label: string;
  to: string;
}

interface SecondaryNavProps {
  items: NavItem[];
}

export function SecondaryNav({ items }: SecondaryNavProps) {
  return (
    <nav className="mb-8 flex flex-wrap items-center gap-2 border-b border-slate-800 pb-px">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            classNames(
              'relative px-4 py-2 text-sm font-medium transition-colors font-body',
              isActive
                ? 'text-forge-400'
                : 'text-slate-400 hover:text-slate-200'
            )
          }
        >
          {({ isActive }) => (
            <>
              {item.label}
              {isActive && (
                <div className="absolute inset-x-0 -bottom-px h-0.5 bg-forge-500 shadow-glow" />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
