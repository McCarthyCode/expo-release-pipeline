import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { createApiClient, type ApiClient, type UserUpdate } from '../api';
import { API_URL } from '../config';
import type { User } from '../types';
import { installDebugInterface } from './debug';
import type { Session } from './session';
import { createAuthStore, LOADING, type AuthStoreOptions } from './store';
import { tokenStorage } from './tokenStorage';

export interface AuthContextValue extends Session {
  /** The API client, sending this session's token. */
  api: ApiClient;
  /** Signs in; throws an ApiError with the server's validation errors. */
  login(email: string, password: string): Promise<void>;
  /** Registers and signs in; throws an ApiError with the server's errors. */
  register(username: string, email: string, password: string): Promise<void>;
  /** Saves the user's settings; throws an ApiError with the server's errors. */
  updateUser(fields: UserUpdate): Promise<User>;
  logout(): Promise<void>;
  /** Asks the server about the stored token again (from `unavailable`). */
  retry(): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const defaults: AuthStoreOptions = {
  storage: tokenStorage,
  createClient: (getToken) => createApiClient({ baseUrl: API_URL, getToken }),
};

const serverSnapshot = () => LOADING;

export interface AuthProviderProps extends Partial<AuthStoreOptions> {
  children: ReactNode;
}

/** Holds the session, restores it at launch and exposes it with `useAuth`. */
export function AuthProvider({ children, ...options }: AuthProviderProps) {
  const [store] = useState(() => createAuthStore({ ...defaults, ...options }));
  const session = useSyncExternalStore(store.subscribe, store.getSession, serverSnapshot);

  useEffect(() => {
    void store.restore();
  }, [store]);

  useEffect(
    () =>
      installDebugInterface({
        getToken: () => store.getSession().token,
        getAuthState: () => store.getSession().status,
        getCurrentUser: () => store.getSession().user,
      }),
    [store],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      ...session,
      api: store.api,
      login: store.login,
      register: store.register,
      updateUser: store.updateUser,
      logout: store.logout,
      retry: store.restore,
    }),
    [session, store],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return value;
}
