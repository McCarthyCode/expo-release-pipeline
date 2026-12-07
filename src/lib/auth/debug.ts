import type { User } from '../types';
import type { AuthStatus, Session } from './session';

/**
 * The `window.__conduit_debug__` interface the RealWorld e2e suite reads
 * (specs/e2e/helpers/debug.ts in the RealWorld repo).
 */
export interface ConduitDebug {
  getToken(): string | null;
  getAuthState(): AuthStatus;
  getCurrentUser(): User | null;
}

declare global {
  var __conduit_debug__: ConduitDebug | undefined;
}

/**
 * Exposes the debug interface on web. Returns a function that removes it.
 * Does nothing outside a browser.
 */
export function installDebugInterface(debug: ConduitDebug, target: typeof globalThis = globalThis) {
  if (typeof (target as { document?: unknown }).document === 'undefined') {
    return () => undefined;
  }
  target.__conduit_debug__ = debug;
  return () => {
    if (target.__conduit_debug__ === debug) {
      delete target.__conduit_debug__;
    }
  };
}

/**
 * The debug interface over the current session, or null before the app has
 * created one. Until the session is restored, `getToken` reads the stored
 * token directly (`peekToken`), so it answers right after a reload, before
 * React has rendered or the server has been asked.
 */
export function debugView(
  getSession: () => Session | null,
  peekToken: () => string | null,
): ConduitDebug {
  return {
    getToken: () => {
      const session = getSession();
      if (!session || session.status === 'loading') {
        return session?.token ?? peekToken();
      }
      return session.token;
    },
    getAuthState: () => getSession()?.status ?? 'loading',
    getCurrentUser: () => getSession()?.user ?? null,
  };
}
