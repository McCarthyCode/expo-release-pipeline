import { renderHook } from '@testing-library/react-native';

import { hasParamPlaceholder, useHydrated } from '../hydration';

describe('hasParamPlaceholder', () => {
  it('spots a parameter left as its own placeholder', () => {
    expect(hasParamPlaceholder({ username: '[username]' })).toBe(true);
    expect(hasParamPlaceholder({ tag: '[tag]', page: '2' })).toBe(true);
    expect(hasParamPlaceholder({ rest: ['[...rest]'] })).toBe(true);
  });

  it('accepts real values, bracketed ones included', () => {
    expect(hasParamPlaceholder({})).toBe(false);
    expect(hasParamPlaceholder({ username: 'jake' })).toBe(false);
    expect(hasParamPlaceholder({ tag: '[wip]' })).toBe(false);
    expect(hasParamPlaceholder({ username: '[tag]' })).toBe(false);
    expect(hasParamPlaceholder({ tag: 'a[b]' })).toBe(false);
    expect(hasParamPlaceholder({ rest: ['a', '[...rest]'] })).toBe(false);
    expect(hasParamPlaceholder({ feed: undefined })).toBe(false);
  });
});

describe('useHydrated', () => {
  it('is true once rendered on the client', async () => {
    const { result } = await renderHook(() => useHydrated());
    expect(result.current).toBe(true);
  });
});
