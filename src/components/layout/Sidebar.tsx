import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ROUTES } from '@/constants';
import { Permission } from '@/types';
import { classNames, getInitials } from '@/utils';

export function Sidebar() {
  const { user, hasPermission, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    ...(hasPermission(Permission.TIMESHEET_VIEW_PERSONAL)
      ? [
          {
            label: 'My Timesheet',
            to: ROUTES.DASHBOARD,
            icon: (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="1" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                <rect x="11" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                <rect x="1" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                <rect x="11" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            ),
          },
        ]
      : []),
    ...(hasPermission(Permission.TIMESHEET_MANAGE_TEAM)
      ? [
          {
            label: 'Team Overview',
            to: ROUTES.MANAGER,
            icon: (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M3 5h12M3 9h8M3 13h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            ),
          },
        ]
      : []),
    ...(hasPermission(Permission.MANAGE_USERS) || hasPermission(Permission.MANAGE_ROLES) || hasPermission(Permission.TEAM_WRITE) || hasPermission(Permission.CLIENT_WRITE)
      ? [
          {
            label: 'Control Panel',
            to: ROUTES.ADMIN,
            icon: (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 1v16M1 9h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            ),
          },
        ]
      : []),
  ];

  async function handleLogout() {
    await logout();
    navigate(ROUTES.LOGIN);
  }

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-slate-800 bg-slate-925">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-800/60">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-forge-600 shadow-glow">
          <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span className="text-base font-bold text-slate-100 font-display tracking-tight">
          Task<span className="text-forge-400">forge</span>
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        <p className="px-2 mb-3 text-[10px] font-semibold uppercase tracking-widest text-slate-600 font-display">
          Workspace
        </p>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === ROUTES.DASHBOARD}
            className={({ isActive }) =>
              classNames(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium font-body transition-all duration-100',
                isActive
                  ? 'bg-forge-600/15 text-forge-300 border border-forge-600/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-transparent'
              )
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="border-t border-slate-800 p-3">
        <div className="flex items-center gap-3 rounded-lg p-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forge-700 text-xs font-bold text-forge-100 font-display">
            {user ? getInitials(user.name) : '?'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-200 font-body leading-tight flex items-center gap-2">
              {user?.name ?? '—'}
              {user?.role?.name && (
                <span className="inline-flex items-center rounded-sm bg-forge-500/20 px-1.5 py-0.5 text-[opacity] text-[10px] font-medium text-forge-300 ring-1 ring-inset ring-forge-500/20 uppercase tracking-wider">
                  {user.role.name}
                </span>
              )}
            </p>
            <p className="truncate text-xs text-slate-500 font-body">{user?.email ?? ''}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Log out"
            className="shrink-0 rounded-md p-1 text-slate-500 hover:text-rose-400 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3M10 11l3-3-3-3M13 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}
