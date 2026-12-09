/* ============================================================
   Motion Lab — контекст авторизации.
   Сессия восстанавливается при перезагрузке страницы и при
   повторном посещении (хранится в localStorage через адаптер).
   ============================================================ */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authAdapter } from './adapters/localAuth';
import type { AppUser } from '../types/course';

interface AuthContextValue {
  user: AppUser | null;
  /** Идёт восстановление сессии при загрузке */
  initializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (patch: { name?: string; email?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  initializing: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  updateProfile: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [initializing, setInitializing] = useState(true);

  // Восстановление сессии при загрузке приложения
  useEffect(() => {
    let alive = true;
    authAdapter
      .getSession()
      .then((u) => {
        if (alive) setUser(u);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setInitializing(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const u = await authAdapter.login(email, password);
    setUser(u);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const u = await authAdapter.register(name, email, password);
    setUser(u);
  }, []);

  const logout = useCallback(async () => {
    await authAdapter.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (patch: { name?: string; email?: string }) => {
    if (!user) throw new Error('Нет активной сессии');
    const u = await authAdapter.updateProfile(user.id, patch);
    setUser(u);
  }, [user]);

  const value = useMemo(
    () => ({ user, initializing, login, register, logout, updateProfile }),
    [user, initializing, login, register, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
