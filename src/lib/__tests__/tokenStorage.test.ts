import * as SecureStore from 'expo-secure-store';

// ESLint resolves both paths to the .web file; Jest (native) does not.
// eslint-disable-next-line import/no-duplicates
import { tokenStorage as nativeStorage } from '../auth/tokenStorage';
import { TOKEN_KEY } from '../auth/tokenStorage.types';
// eslint-disable-next-line import/no-duplicates
import { tokenStorage as webStorage } from '../auth/tokenStorage.web';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => 'from-keychain'),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}));

it('uses the jwtToken key from the RealWorld spec', () => {
  expect(TOKEN_KEY).toBe('jwtToken');
});

describe('native token storage (SecureStore)', () => {
  it('reads, writes and deletes under jwtToken', async () => {
    await expect(nativeStorage.get()).resolves.toBe('from-keychain');
    await nativeStorage.set('t1');
    await nativeStorage.remove();
    expect(SecureStore.getItemAsync).toHaveBeenCalledWith('jwtToken');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('jwtToken', 't1');
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('jwtToken');
  });
});

describe('web token storage (localStorage)', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

  function fakeLocalStorage() {
    const items = new Map<string, string>();
    return {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
      removeItem: (key: string) => void items.delete(key),
      items,
    };
  }

  function install(value: unknown) {
    Object.defineProperty(globalThis, 'localStorage', {
      value,
      configurable: true,
      writable: true,
    });
  }

  afterEach(() => {
    if (original) {
      Object.defineProperty(globalThis, 'localStorage', original);
    } else {
      delete (globalThis as { localStorage?: unknown }).localStorage;
    }
  });

  it('keeps the token in localStorage under jwtToken', async () => {
    const storage = fakeLocalStorage();
    install(storage);
    await expect(webStorage.get()).resolves.toBeNull();
    await webStorage.set('t2');
    expect(storage.items.get('jwtToken')).toBe('t2');
    await expect(webStorage.get()).resolves.toBe('t2');
    expect(webStorage.peek?.()).toBe('t2');
    await webStorage.remove();
    expect(webStorage.peek?.()).toBeNull();
    expect(storage.items.has('jwtToken')).toBe(false);
  });

  it('does nothing without localStorage (static rendering)', async () => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
    await expect(webStorage.get()).resolves.toBeNull();
    await expect(webStorage.set('t3')).resolves.toBeUndefined();
    await expect(webStorage.remove()).resolves.toBeUndefined();
    expect(webStorage.peek?.()).toBeNull();
  });

  it('does nothing when the browser refuses access', async () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError');
      },
    });
    await expect(webStorage.get()).resolves.toBeNull();
  });
});
