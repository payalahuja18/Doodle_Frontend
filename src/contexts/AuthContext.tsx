import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  login as apiLogin,
  signUp as apiSignUp,
  logout as apiLogout,
  refreshAccessToken,
  getRefreshToken,
} from '../services/apiService';
import type { AuthUser } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  login: (username: string, password: string) => Promise<void>;
  signUp: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

function parseJwtPayload(token: string): { username?: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(payload) as { username?: string };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(false);

  const logout = useCallback(() => {
    apiLogout();
    setUser(null);
  }, []);

  const initializeSession = useCallback(async () => {
    const refresh = getRefreshToken();
    if (!refresh) return;
    setLoading(true);
    try {
      const token = await refreshAccessToken();
      const payload = parseJwtPayload(token);
      setUser({ username: payload?.username ?? 'User' });
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    initializeSession();
  }, [initializeSession]);

  const login = useCallback(async (username: string, password: string) => {
    await apiLogin(username, password);
    setUser({ username });
  }, []);

  const signUp = useCallback(async (username: string, email: string, password: string) => {
    await apiSignUp(username, email, password);
    setUser({ username });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      login,
      signUp,
      logout,
      isAuthenticated: !!user,
      loading,
    }),
    [user, login, signUp, logout, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthContext };
