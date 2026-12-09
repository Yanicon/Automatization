/* ============================================================
   Motion Lab — контекст входа.
   Вход по никнейму, сессия восстанавливается из кеша браузера.
   ============================================================ */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authAdapter } from './adapters/localAuth';
import type { AppUser } from '../types/course';

interface AuthContextValue {
  user: AppUser | null;
  /** Вход по никнейму: создаёт или восстанавливает профиль */
  signIn: (nickname: string) => void;
  /** Сменить никнейм текущего профиля */
  rename: (nickname: string) => void;
  /** Выйти: сессия забывается, прогресс остаётся привязан к никнейму */
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  signIn: () => {},
  rename: () => {},
  signOut: () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Синхронное восстановление сессии из кеша — вход выполняется мгновенно
  const [user, setUser] = useState<AppUser | null>(() => authAdapter.getSession());

  const signIn = useCallback((nickname: string) => {
    setUser(authAdapter.signIn(nickname));
  }, []);

  const rename = useCallback((nickname: string) => {
    setUser(authAdapter.rename(nickname));
  }, []);

  const signOut = useCallback(() => {
    authAdapter.signOut();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, signIn, rename, signOut }),
    [user, signIn, rename, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
