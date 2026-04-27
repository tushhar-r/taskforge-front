import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Permission } from '@/types';
import { ROUTES } from '@/constants';
import { FullPageLoader } from '@/components/ui';

interface PermissionGuardProps {
  /** The specific permission required for this route */
  requirePermission: Permission;
  /** Where to redirect if the user doesn't have the permission */
  fallbackRoute?: string;
}

export function PermissionGuard({ requirePermission, fallbackRoute = ROUTES.LOGIN }: PermissionGuardProps) {
  const { isAuthenticated, isInitializing, hasPermission } = useAuth();

  if (isInitializing) {
    return <FullPageLoader />;
  }

  // If not authenticated, we should ideally go to login. 
  // However, ProtectedRoute usually wraps this, so this should rarely happen.
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  // If authenticated but missing permission, go to fallback route
  if (!hasPermission(requirePermission)) {
    return <Navigate to={fallbackRoute} replace />;
  }

  return <Outlet />;
}
