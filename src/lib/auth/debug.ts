import type { User } from '../types';
import type { AuthStatus } from './session';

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
