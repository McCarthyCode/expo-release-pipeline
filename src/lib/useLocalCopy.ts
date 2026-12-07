import { useCallback, useState } from 'react';

type Update<T> = T | ((current: T) => T);

/**
 * A local copy of `source` that the screen can change (after favouriting an
 * article, posting a comment...). When `source` itself changes (a reload,
 * another user), the local changes are dropped and the copy follows it again.
 */
export function useLocalCopy<T>(source: T): [T, (next: Update<T>) => void] {
  const [local, setLocal] = useState<{ source: T; value: T } | null>(null);
  const value = local !== null && local.source === source ? local.value : source;

  const update = useCallback(
    (next: Update<T>) =>
      setLocal((current) => {
        const base = current !== null && current.source === source ? current.value : source;
        return {
          source,
          value: typeof next === 'function' ? (next as (current: T) => T)(base) : next,
        };
      }),
    [source],
  );

  return [value, update];
}
