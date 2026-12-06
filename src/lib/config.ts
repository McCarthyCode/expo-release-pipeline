/**
 * The public RealWorld demo backend. Used when EXPO_PUBLIC_API_URL isn't set.
 */
export const DEFAULT_API_URL = 'https://api.realworld.show/api';

/**
 * The base URL of the Conduit (RealWorld) API, without a trailing slash.
 *
 * Set EXPO_PUBLIC_API_URL to point the app at another backend. Expo inlines
 * EXPO_PUBLIC_* variables at build time, so a change needs a rebuild (or a
 * restart of `expo start`).
 */
export function resolveApiUrl(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    return DEFAULT_API_URL;
  }
  if (!/^https?:\/\//.test(trimmed)) {
    throw new Error(`EXPO_PUBLIC_API_URL must start with http:// or https://, got "${trimmed}"`);
  }
  return trimmed.replace(/\/+$/, '');
}

export const API_URL = resolveApiUrl(process.env.EXPO_PUBLIC_API_URL);
