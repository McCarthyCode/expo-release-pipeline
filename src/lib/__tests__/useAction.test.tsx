import { act, renderHook } from '@testing-library/react-native';

import { ApiError } from '../api';
import { useAction } from '../useAction';

describe('useAction', () => {
  it('runs the work, reporting busy meanwhile, and resolves true', async () => {
    let finish: () => void = () => undefined;
    const { result } = await renderHook(() => useAction());
    let running!: Promise<boolean>;
    await act(async () => {
      running = result.current.run(() => new Promise<void>((resolve) => (finish = resolve)));
    });
    expect(result.current.busy).toBe(true);
    await act(async () => finish());
    await expect(running).resolves.toBe(true);
    expect(result.current.busy).toBe(false);
    expect(result.current.errors).toEqual([]);
  });

  it('keeps the errors of a failed run and resolves false', async () => {
    const { result } = await renderHook(() => useAction());
    let ok!: boolean;
    await act(async () => {
      ok = await result.current.run(async () => {
        throw new ApiError(422, { title: ["can't be blank"] });
      });
    });
    expect(ok).toBe(false);
    expect(result.current.errors).toEqual(["title can't be blank"]);
    expect(result.current.busy).toBe(false);

    await act(async () => result.current.clearErrors());
    expect(result.current.errors).toEqual([]);
  });

  it('shows a generic message for an unexpected error', async () => {
    const { result } = await renderHook(() => useAction());
    await act(async () => {
      await result.current.run(async () => {
        throw new Error('boom');
      });
    });
    expect(result.current.errors).toEqual(['Something went wrong. Please try again.']);
  });

  it('ignores a second run while one is in progress', async () => {
    let finish: () => void = () => undefined;
    const work = jest.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const { result } = await renderHook(() => useAction());
    let first!: Promise<boolean>;
    let second!: Promise<boolean>;
    await act(async () => {
      first = result.current.run(work);
      second = result.current.run(work);
    });
    await expect(second).resolves.toBe(false);
    await act(async () => finish());
    await expect(first).resolves.toBe(true);
    expect(work).toHaveBeenCalledTimes(1);
  });

  it('clears the previous errors when a new run starts', async () => {
    const { result } = await renderHook(() => useAction());
    await act(async () => {
      await result.current.run(async () => {
        throw new ApiError(0, { '': ['Unable to connect'] });
      });
    });
    expect(result.current.errors).toEqual(['Unable to connect']);
    await act(async () => {
      await result.current.run(async () => undefined);
    });
    expect(result.current.errors).toEqual([]);
  });
});
