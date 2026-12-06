import type { ApiClient } from '../api';
import { useResource } from '../useResource';
import { useAuth } from './AuthProvider';

/**
 * Loads data from the API for a screen, as the current session sees it.
 * Waits while the session is being restored, so the first request already
 * carries the stored token, and loads again when the token changes (sign-in,
 * sign-out), since the API answers differently for each user.
 */
export function useApiResource<T>(
  key: string,
  load: (api: ApiClient) => Promise<T>,
  enabled = true,
) {
  const { api, status, token } = useAuth();
  return useResource(`${token ?? ''}|${key}`, () => load(api), enabled && status !== 'loading');
}
