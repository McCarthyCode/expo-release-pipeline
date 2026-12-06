import { ApiError, type ApiClient } from '../api';
import type { User } from '../types';
import type { TokenStorage } from './tokenStorage.types';

/**
 * - `loading`: reading the stored token and checking it with the server.
 * - `authenticated`: the server accepted the token.
 * - `unauthenticated`: no token, or the server rejected it (4xx).
 * - `unavailable`: there is a token, but the server couldn't be asked about it
 *   (network error, 5xx, unreadable reply). The token is kept and the app
 *   stays browsable; the user can retry.
 */
export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'unavailable';

export interface Session {
  status: AuthStatus;
  token: string | null;
  user: User | null;
}

export const SIGNED_OUT: Session = { status: 'unauthenticated', token: null, user: null };

async function readToken(storage: TokenStorage): Promise<string | null> {
  try {
    return await storage.get();
  } catch {
    return null;
  }
}

/**
 * Restores the session from storage at launch: reads the token and asks the
 * server who it belongs to. A 4xx means the token is no good, so it is
 * removed; any other failure keeps it and reports `unavailable`. If the
 * server returns a different (refreshed) token, that one is stored.
 */
export async function restoreSession(
  storage: TokenStorage,
  api: Pick<ApiClient, 'getCurrentUser'>,
): Promise<Session> {
  const token = await readToken(storage);
  if (!token) {
    return SIGNED_OUT;
  }
  try {
    const user = await api.getCurrentUser(token);
    if (user.token && user.token !== token) {
      await storage.set(user.token).catch(() => undefined);
    }
    return signedIn(user, token);
  } catch (error) {
    if (error instanceof ApiError && error.isClientError) {
      // Only if it is still the stored token: a sign-in may have replaced it.
      if ((await readToken(storage)) === token) {
        await storage.remove().catch(() => undefined);
      }
      return SIGNED_OUT;
    }
    return { status: 'unavailable', token, user: null };
  }
}

/** The session for a user the server just returned. */
export function signedIn(user: User, fallbackToken: string): Session {
  return { status: 'authenticated', token: user.token || fallbackToken, user };
}
