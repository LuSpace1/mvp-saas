import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { ApiError } from '../../lib/apiClient';
import {
  fetchCurrentUser,
  loginWithCredentials,
  loginWithGoogle,
  logoutSession,
} from '../services/authService';
import type { AuthUser } from '../types/auth';

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (identifier: string, password: string) => Promise<AuthUser>;
  loginGoogle: (idToken: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
}

// El hook `useAuth` vive junto al provider por ergonomía de importación; ESLint
// permite esta excepción vía `allowExportNames` (ver eslint.config.js).
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>.');
  }
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Bootstrap: al montar consultamos la sesión actual vía cookie HttpOnly.
  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      try {
        const currentUser = await fetchCurrentUser();
        if (!cancelled) setUser(currentUser);
      } catch {
        // 401 (sin sesión) o error de red: la app sigue funcionando sin usuario.
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    const authenticatedUser = await loginWithCredentials(identifier, password);
    setUser(authenticatedUser);
    setIsLoading(false);
    return authenticatedUser;
  }, []);

  const loginGoogle = useCallback(async (idToken: string) => {
    const authenticatedUser = await loginWithGoogle(idToken);
    setUser(authenticatedUser);
    setIsLoading(false);
    return authenticatedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutSession();
    } catch {
      // Aunque falle el servidor, limpiamos la sesión local igualmente.
    } finally {
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      // Sin sesión válida: dejamos al usuario deslogueado sin romper la UI.
      if (error instanceof ApiError && error.status === 401) {
        setUser(null);
        return null;
      }
      throw error;
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: user !== null,
      login,
      loginGoogle,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, loginGoogle, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
