import { useSyncExternalStore } from 'react';

const subscribe = () => () => undefined;

/**
 * False while rendering on the server and while hydrating that HTML in the
 * browser, true from the render after that. Content rendered only when true
 * is never hydrated, so it can't keep the server's attributes.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/**
 * True for a path that still holds a dynamic segment's placeholder, such as
 * `/profile/[username]`: the static export renders each dynamic route once,
 * with its parameter names in place of values.
 */
export function hasRoutePlaceholder(pathname: string): boolean {
  return /(^|\/)\[[^/]+\](\/|$)/.test(pathname);
}
