import { useCallback, useEffect, useEffectEvent, useState } from 'react';

export interface Resource<T> {
  data: T | undefined;
  error: unknown;
  loading: boolean;
  reload: () => void;
}

interface State<T> {
  /** The key and reload count this result is for. */
  id: string;
  data?: T;
  error?: unknown;
}

/**
 * Loads data for a screen. `key` names what is loaded (for example the slug):
 * when it changes, the old result is dropped and `load` runs again. A reply
 * for an old key is ignored. `reload` loads the same key again, and
 * `enabled: false` waits (reporting `loading`) without loading.
 */
export function useResource<T>(key: string, load: () => Promise<T>, enabled = true): Resource<T> {
  const [nonce, setNonce] = useState(0);
  const id = `${nonce}:${key}`;
  const [state, setState] = useState<State<T>>({ id: '' });
  const run = useEffectEvent(load);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    let current = true;
    run().then(
      (data) => current && setState({ id, data }),
      (error: unknown) => current && setState({ id, error }),
    );
    return () => {
      current = false;
    };
  }, [id, enabled]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  // Until a result for this key (and reload) arrives, it is loading.
  const fresh = state.id === id;
  return {
    data: fresh ? state.data : undefined,
    error: fresh ? state.error : undefined,
    loading: !fresh,
    reload,
  };
}
