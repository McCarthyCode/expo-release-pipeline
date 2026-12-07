import { act, renderHook } from '@testing-library/react-native';

import { useLocalCopy } from '../useLocalCopy';

describe('useLocalCopy', () => {
  it('starts as the source and takes local changes', async () => {
    const source = { count: 1 };
    const { result } = await renderHook(() => useLocalCopy(source));
    expect(result.current[0]).toBe(source);
    await act(async () => result.current[1]({ count: 2 }));
    expect(result.current[0]).toEqual({ count: 2 });
  });

  it('applies function updates to the latest local value', async () => {
    const source = [1];
    const { result } = await renderHook(() => useLocalCopy(source));
    await act(async () => {
      result.current[1]((list) => [...list, 2]);
      result.current[1]((list) => [...list, 3]);
    });
    expect(result.current[0]).toEqual([1, 2, 3]);
  });

  it('drops local changes when the source changes', async () => {
    const { result, rerender } = await renderHook(
      ({ source }: { source: string }) => useLocalCopy(source),
      {
        initialProps: { source: 'a' },
      },
    );
    await act(async () => result.current[1]('changed'));
    expect(result.current[0]).toBe('changed');
    await rerender({ source: 'b' });
    expect(result.current[0]).toBe('b');
  });

  it('works on an undefined source (data not loaded yet)', async () => {
    const { result } = await renderHook(() => useLocalCopy<string[] | undefined>(undefined));
    await act(async () => result.current[1]((list) => [...(list ?? []), 'x']));
    expect(result.current[0]).toEqual(['x']);
  });
});
