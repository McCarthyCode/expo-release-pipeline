import { renderHook } from '@testing-library/react-native';

import { hasRoutePlaceholder, useHydrated } from '../hydration';

describe('hasRoutePlaceholder', () => {
  it('spots a dynamic segment left as its name', () => {
    expect(hasRoutePlaceholder('/profile/[username]')).toBe(true);
    expect(hasRoutePlaceholder('/profile/[username]/favorites')).toBe(true);
    expect(hasRoutePlaceholder('/[...rest]')).toBe(true);
  });

  it('accepts real paths, brackets inside a value included', () => {
    expect(hasRoutePlaceholder('/')).toBe(false);
    expect(hasRoutePlaceholder('/profile/jake')).toBe(false);
    expect(hasRoutePlaceholder('/tag/a[b]')).toBe(false);
    expect(hasRoutePlaceholder('/article/x-[1]-y')).toBe(false);
  });
});

describe('useHydrated', () => {
  it('is true once rendered on the client', async () => {
    const { result } = await renderHook(() => useHydrated());
    expect(result.current).toBe(true);
  });
});
