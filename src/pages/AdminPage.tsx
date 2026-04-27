import { Outlet } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHeader, SecondaryNav } from '@/components/ui';
import { ROUTES } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { Permission } from '@/types';

export default function AdminPage() {
  const { hasPermission } = useAuth();

  const navItems = [];
  
  if (hasPermission(Permission.MANAGE_USERS)) {
    navItems.push({ label: 'Users', to: ROUTES.ADMIN_USERS });
  }
  if (hasPermission(Permission.MANAGE_ROLES)) {
    navItems.push({ label: 'Roles', to: ROUTES.ADMIN_ROLES });
  }
  if (hasPermission(Permission.TEAM_WRITE)) {
    navItems.push({ label: 'Teams', to: ROUTES.ADMIN_TEAMS });
  }
  if (hasPermission(Permission.CLIENT_WRITE)) {
    navItems.push({ label: 'Clients', to: ROUTES.ADMIN_CLIENTS });
  }

  return (
    <DashboardLayout title="Control Panel">
      <PageHeader 
        title="Admin Settings" 
        subtitle="Manage users, roles, teams, and global clients."
      />
      
      <SecondaryNav items={navItems} />
      
      <div className="mt-6">
        <Outlet />
      </div>
    </DashboardLayout>
  );
}
