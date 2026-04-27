import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui';

export default function UnauthorizedPage() {
  const { logout, user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-925 border border-slate-800 rounded-2xl p-8 shadow-2xl text-center">
        <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
          ⚠️
        </div>
        
        <h1 className="text-2xl font-bold text-white mb-2 font-display">Access Denied</h1>
        <p className="text-slate-400 mb-8 font-body">
          You don't have permission to access any of the primary portals. <br/>
          <span className="text-xs text-slate-500 mt-2 block italic text-center">
            (Logged in as: {user?.email})
          </span>
        </p>

        <div className="space-y-3">
          <Button variant="secondary" fullWidth onClick={() => window.location.href = '/'}>
            Try Refreshing
          </Button>
          <Button variant="danger" fullWidth onClick={() => logout()}>
            Sign Out
          </Button>
        </div>

        <p className="mt-8 text-xs text-slate-600">
          If you believe this is an error, please contact your administrator.
        </p>
      </div>
    </div>
  );
}
