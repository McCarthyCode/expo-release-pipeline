/**
 * Where the JWT is kept between launches. The key is the one the RealWorld
 * frontend spec and its e2e suite use for localStorage.
 */
export const TOKEN_KEY = 'jwtToken';

export interface TokenStorage {
  get(): Promise<string | null>;
  set(token: string): Promise<void>;
  remove(): Promise<void>;
  /** Web only: the stored token, read synchronously (for the debug interface). */
  peek?(): string | null;
}
