import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useResource } from '../useResource';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('useResource', () => {
  it('loads, then returns the data', async () => {
    const { result } = await renderHook(() => useResource('a', async () => 42));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toBe(42);
    expect(result.current.error).toBeUndefined();
  });

  it('returns the error of a failed load', async () => {
    const failure = new Error('nope');
    const { result } = await renderHook(() =>
      useResource('a', async () => {
        throw failure;
      }),
    );
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe(failure);
  });

  it('ignores a reply for a previous key', async () => {
    const first = deferred<string>();
    const second = deferred<string>();
    const loads: Record<string, Promise<string>> = { a: first.promise, b: second.promise };
    const { result, rerender } = await renderHook(
      ({ id }: { id: string }) => useResource(id, () => loads[id]),
      {
        initialProps: { id: 'a' },
      },
    );
    await rerender({ id: 'b' });
    await act(async () => first.resolve('stale'));
    expect(result.current.loading).toBe(true);
    await act(async () => second.resolve('fresh'));
    expect(result.current.data).toBe('fresh');
  });

  it('waits while disabled and loads again on reload', async () => {
    const load = jest.fn(async () => 'x');
    const { result, rerender } = await renderHook(
      ({ on }: { on: boolean }) => useResource('k', load, on),
      {
        initialProps: { on: false },
      },
    );
    expect(result.current.loading).toBe(true);
    expect(load).not.toHaveBeenCalled();
    await rerender({ on: true });
    await waitFor(() => expect(result.current.data).toBe('x'));
    await act(async () => result.current.reload());
    await waitFor(() => expect(load).toHaveBeenCalledTimes(2));
    expect(result.current.data).toBe('x');
  });
});
