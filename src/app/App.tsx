import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute } from './ProtectedRoute';
import { FullPageLoader } from '@/components/ui';
import { ROUTES } from '@/constants';
import { useAuth } from '@/context/AuthContext';

import { PermissionGuard } from './PermissionGuard';
import { Permission } from '@/types';

// Lazy-loaded pages for code splitting
const LoginPage         = lazy(() => import('@/pages/LoginPage'));
const RegisterPage      = lazy(() => import('@/pages/RegisterPage'));
const TimesheetPage     = lazy(() => import('@/pages/TimesheetPage'));
const ManagerDashboardPage = lazy(() => import('@/pages/ManagerDashboardPage'));
const AdminPage         = lazy(() => import('@/pages/AdminPage'));
const NotFoundPage      = lazy(() => import('@/pages/NotFoundPage'));

// Admin pages
const UsersPage         = lazy(() => import('@/pages/admin/UsersPage'));
const RolesPage         = lazy(() => import('@/pages/admin/RolesPage'));
const TeamsPage         = lazy(() => import('@/pages/admin/TeamsPage'));
const ClientsPage       = lazy(() => import('@/pages/admin/ClientsPage'));
const UnauthorizedPage  = lazy(() => import('@/pages/UnauthorizedPage'));

function RootRedirect() {
  const { user, hasPermission } = useAuth();

  useEffect(() => {
    console.log('[RootRedirect] Checking permissions for user:', {
      email: user?.email,
      role: user?.role?.name,
      permissions: user?.role?.permissions
    });
  }, [user]);
  
  // Prioritize Admin/Manager views for those roles
  if (hasPermission(Permission.MANAGE_USERS) || hasPermission(Permission.MANAGE_ROLES)) {
    return <Navigate to={ROUTES.ADMIN} replace />;
  }
  if (hasPermission(Permission.TIMESHEET_MANAGE_TEAM)) {
    return <Navigate to={ROUTES.MANAGER} replace />;
  }
  if (hasPermission(Permission.TIMESHEET_VIEW_PERSONAL)) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }
  
  // If authenticated but matching NO major portal, send to Unauthorized page
  return <Navigate to="/unauthorized" replace />;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<FullPageLoader />}>
          <Routes>
            {/* Root redirect */}
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
            </Route>

            {/* Public routes — redirect if already authenticated */}
            <Route element={<ProtectedRoute redirectAuthenticated />}>
              <Route path={ROUTES.LOGIN}    element={<LoginPage />} />
              <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            </Route>

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              
              {/* Employee Area */}
              <Route element={<PermissionGuard requirePermission={Permission.TIMESHEET_VIEW_PERSONAL} />}>
                <Route path={ROUTES.DASHBOARD} element={<TimesheetPage />} />
              </Route>

              {/* Manager Area */}
              <Route element={<PermissionGuard requirePermission={Permission.TIMESHEET_MANAGE_TEAM} />}>
                <Route path={ROUTES.MANAGER} element={<ManagerDashboardPage />} />
              </Route>

              {/* Admin Area (Shell) */}
              <Route path={ROUTES.ADMIN} element={<AdminPage />}>
                {/* We just default to Users page if they navigate to /admin */}
                <Route index element={<Navigate to={ROUTES.ADMIN_USERS} replace />} />
                
                <Route element={<PermissionGuard requirePermission={Permission.MANAGE_USERS} />}>
                  <Route path={ROUTES.ADMIN_USERS} element={<UsersPage />} />
                </Route>
                
                <Route element={<PermissionGuard requirePermission={Permission.MANAGE_ROLES} />}>
                  <Route path={ROUTES.ADMIN_ROLES} element={<RolesPage />} />
                </Route>
                
                <Route element={<PermissionGuard requirePermission={Permission.TEAM_WRITE} />}>
                  <Route path={ROUTES.ADMIN_TEAMS} element={<TeamsPage />} />
                </Route>
                
                <Route element={<PermissionGuard requirePermission={Permission.CLIENT_WRITE} />}>
                  <Route path={ROUTES.ADMIN_CLIENTS} element={<ClientsPage />} />
                </Route>
              </Route>

            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
