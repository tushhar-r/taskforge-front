import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ROUTES } from '@/constants';
import { FullPageLoader } from '@/components/ui';

interface ProtectedRouteProps {
  /** If true, redirects authenticated users away (e.g., login/register pages) */
  redirectAuthenticated?: boolean;
}

export function ProtectedRoute({ redirectAuthenticated = false }: ProtectedRouteProps) {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <FullPageLoader />;
  }

  if (redirectAuthenticated && isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  if (!redirectAuthenticated && !isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  return <Outlet />;
}
