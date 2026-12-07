import { TOKEN_KEY, type TokenStorage } from './tokenStorage.types';

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    // Some browsers throw on access when storage is disabled.
    return null;
  }
}

/**
 * Web: the JWT lives in localStorage under `jwtToken`, as the RealWorld spec
 * asks. Without storage (static rendering, or storage disabled) nothing is
 * kept and nothing is read.
 */
export const tokenStorage: TokenStorage = {
  get: async () => storage()?.getItem(TOKEN_KEY) ?? null,
  set: async (token) => {
    storage()?.setItem(TOKEN_KEY, token);
  },
  remove: async () => {
    storage()?.removeItem(TOKEN_KEY);
  },
  peek: () => storage()?.getItem(TOKEN_KEY) ?? null,
};
