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

type Params = Record<string, string | string[] | undefined>;

/**
 * True while the route's parameters still hold the static export's
 * placeholders: the export renders each dynamic route once, with
 * `username: "[username]"` (or `rest: ["[...rest]"]` for a catch-all). Only a
 * value equal to its own parameter's placeholder counts, so a tag such as
 * `[wip]` still renders; a tag named exactly `[tag]` is the one value that
 * can't be told apart.
 */
export function hasParamPlaceholder(params: Params): boolean {
  return Object.entries(params).some(([name, value]) =>
    Array.isArray(value)
      ? value.length === 1 && value[0] === `[...${name}]`
      : value === `[${name}]`,
  );
}
