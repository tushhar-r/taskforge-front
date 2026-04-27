import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { STORAGE_KEYS } from "@/constants";
import { authService } from "@/services/authService";
import type { AuthCredentials, RegisterCredentials, User, Permission } from "@/types";

// ─── State ─────────────────────────────────────────────────────────────────────

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isInitializing: boolean;
}

type AuthAction =
  | { type: "INIT_START" }
  | { type: "INIT_DONE"; payload: { user: User | null; token: string | null } }
  | { type: "AUTH_REQUEST" }
  | { type: "AUTH_SUCCESS"; payload: { user: User; token: string } }
  | { type: "AUTH_FAILURE" }
  | { type: "LOGOUT" };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "INIT_START":
      return { ...state, isInitializing: true };
    case "INIT_DONE":
      return { ...state, ...action.payload, isInitializing: false };
    case "AUTH_REQUEST":
      return { ...state, isLoading: true };
    case "AUTH_SUCCESS":
      return { ...state, ...action.payload, isLoading: false };
    case "AUTH_FAILURE":
      return { ...state, isLoading: false };
    case "LOGOUT":
      return {
        user: null,
        token: null,
        isLoading: false,
        isInitializing: false,
      };
    default:
      return state;
  }
}

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  isInitializing: true,
};

// ─── Context ───────────────────────────────────────────────────────────────────

interface AuthContextValue extends AuthState {
  isAuthenticated: boolean;
  hasPermission: (permission: Permission) => boolean;
  login: (credentials: AuthCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Storage helpers ───────────────────────────────────────────────────────────

function persistAuth(token: string, user: User): void {
  localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
}

function clearAuth(): void {
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
}

function readStoredAuth(): { token: string | null; user: User | null } {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  const raw = localStorage.getItem(STORAGE_KEYS.USER);
  let user: User | null = null;
  if (raw) {
    try {
      user = JSON.parse(raw) as User;
    } catch {
      user = null;
    }
  }
  return { token, user };
}

// ─── Provider ──────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Hydrate auth state from storage on mount
  useEffect(() => {
    async function hydrate() {
      dispatch({ type: "INIT_START" });
      const { token, user } = readStoredAuth();

      if (!token || !user) {
        dispatch({ type: "INIT_DONE", payload: { token: null, user: null } });
        return;
      }

      // Optionally validate token with the server
      try {
        const freshUser = await authService.getMe();
        dispatch({ type: "INIT_DONE", payload: { token, user: freshUser } });
      } catch {
        clearAuth();
        dispatch({ type: "INIT_DONE", payload: { token: null, user: null } });
      }
    }

    void hydrate();
  }, []);

  const login = useCallback(async (credentials: AuthCredentials) => {
    dispatch({ type: "AUTH_REQUEST" });
    try {
      const { data } = await authService.login(credentials);
      const token = data.tokens.accessToken;
      const user = data.user;
      persistAuth(token, user);
      dispatch({ type: "AUTH_SUCCESS", payload: { token, user } });
    } catch (err) {
      dispatch({ type: "AUTH_FAILURE" });
      throw err;
    }
  }, []);

  const register = useCallback(async (credentials: RegisterCredentials) => {
    dispatch({ type: "AUTH_REQUEST" });
    try {
      const { data } = await authService.register(credentials);
      const token = data.tokens.accessToken;
      const user = data.user;
      persistAuth(token, user);
      dispatch({ type: "AUTH_SUCCESS", payload: { token, user } });
    } catch (err) {
      dispatch({ type: "AUTH_FAILURE" });
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    clearAuth();
    dispatch({ type: "LOGOUT" });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      isAuthenticated: !!state.token && !!state.user,
      hasPermission: (permission: Permission) => {
        const permissions = state.user?.role?.permissions;
        const has = !!permissions && Array.isArray(permissions) && permissions.includes(permission);
        
        if (!has && state.user) {
          console.debug(`[hasPermission] Check failed: ${permission}`, {
            user: state.user.email,
            role: state.user.role?.name,
            available: permissions
          });
        }
        
        return has;
      },
      login,
      register,
      logout,
    }),
    [state, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ─── Hook ──────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
