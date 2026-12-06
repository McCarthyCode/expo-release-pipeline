import type { TokenStorage } from '../auth/tokenStorage.types';

/** An in-memory TokenStorage that records its calls. */
export function memoryStorage(initial: string | null = null) {
  let value = initial;
  const storage = {
    get: jest.fn(async () => value),
    set: jest.fn(async (token: string) => {
      value = token;
    }),
    remove: jest.fn(async () => {
      value = null;
    }),
    peek: () => value,
  };
  return storage satisfies TokenStorage & { peek: () => string | null };
}
