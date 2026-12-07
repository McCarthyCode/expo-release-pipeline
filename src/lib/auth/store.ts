import type { ApiClient, UserUpdate } from '../api';
import type { User } from '../types';
import { restoreSession, signedIn, SIGNED_OUT, type Session } from './session';
import type { TokenStorage } from './tokenStorage.types';

export const LOADING: Session = { status: 'loading', token: null, user: null };

export interface AuthStoreOptions {
  storage: TokenStorage;
  /** Builds the API client; it reads the token through `getToken`. */
  createClient: (getToken: () => string | null) => ApiClient;
}

/**
 * The session outside React: the provider subscribes to it with
 * useSyncExternalStore, and the API client reads the token from it.
 */
export function createAuthStore({ storage, createClient }: AuthStoreOptions) {
  let session: Session = LOADING;
  // Bumped by every change, so a slow restore can't overwrite a later sign-in.
  let generation = 0;
  const listeners = new Set<() => void>();
  const api = createClient(() => session.token);

  function set(next: Session) {
    generation += 1;
    session = next;
    listeners.forEach((listener) => listener());
  }

  async function finish(user: User) {
    await storage.set(user.token);
    set(signedIn(user, user.token));
  }

  return {
    api,
    getSession: () => session,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    /**
     * Reads the stored token and checks it with the server. The current
     * session stays as it is meanwhile: `loading` at launch, `unavailable`
     * (with its token, so requests keep sending it) during a retry.
     */
    async restore() {
      if (session.status === 'loading') {
        // At launch, expose the stored token at once (still `loading`), so
        // window.__conduit_debug__.getToken() sees it right after a reload.
        const before = generation;
        const stored = await storage.get().catch(() => null);
        if (stored && generation === before) {
          set({ status: 'loading', token: stored, user: null });
        }
      }
      const started = generation;
      const next = await restoreSession(storage, api);
      if (generation === started) {
        set(next);
      }
    },
    /** Throws an ApiError with the server's validation errors. */
    async login(email: string, password: string) {
      await finish(await api.login(email, password));
    },
    /** Throws an ApiError with the server's validation errors. */
    async register(username: string, email: string, password: string) {
      await finish(await api.register(username, email, password));
    },
    /**
     * Saves the user's settings (PUT /user) and updates the session with the
     * reply, storing its token if the server issued a new one. Throws an
     * ApiError with the server's errors; the session is then unchanged.
     */
    async updateUser(fields: UserUpdate): Promise<User> {
      const started = generation;
      const token = session.token;
      const user = await api.updateUser(fields);
      // A sign-out or another sign-in meanwhile wins.
      if (generation !== started || !token) {
        return user;
      }
      if (user.token && user.token !== token) {
        await storage.set(user.token);
      }
      if (generation === started) {
        set(signedIn(user, token));
      }
      return user;
    },
    async logout() {
      set(SIGNED_OUT);
      await storage.remove();
    },
  };
}

export type AuthStore = ReturnType<typeof createAuthStore>;
