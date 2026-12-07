import { fakeUser } from '../__fixtures__/api';
import { debugView, installDebugInterface, type ConduitDebug } from '../auth/debug';
import { LOADING } from '../auth/store';

const debug: ConduitDebug = {
  getToken: () => 'tok',
  getAuthState: () => 'authenticated',
  getCurrentUser: () => fakeUser,
};

describe('installDebugInterface', () => {
  it('exposes window.__conduit_debug__ in a browser and removes it again', () => {
    const fakeWindow = { document: {} } as unknown as typeof globalThis;
    const uninstall = installDebugInterface(debug, fakeWindow);
    expect(fakeWindow.__conduit_debug__?.getToken()).toBe('tok');
    expect(fakeWindow.__conduit_debug__?.getAuthState()).toBe('authenticated');
    expect(fakeWindow.__conduit_debug__?.getCurrentUser()).toEqual(fakeUser);
    uninstall();
    expect(fakeWindow.__conduit_debug__).toBeUndefined();
  });

  it('does nothing outside a browser', () => {
    const notWindow = {} as typeof globalThis;
    installDebugInterface(debug, notWindow)();
    expect(notWindow.__conduit_debug__).toBeUndefined();
  });
});

describe('debugView', () => {
  const signedIn = { status: 'authenticated' as const, token: 'tok', user: fakeUser };

  it('reads the stored token until the session is restored', () => {
    const peek = jest.fn(() => 'stored');
    expect(debugView(() => null, peek).getToken()).toBe('stored');
    expect(debugView(() => LOADING, peek).getToken()).toBe('stored');
    expect(debugView(() => null, peek).getAuthState()).toBe('loading');
    expect(debugView(() => null, peek).getCurrentUser()).toBeNull();
  });

  it('answers from the session once restored, without the storage', () => {
    const peek = jest.fn(() => 'stored');
    const view = debugView(() => signedIn, peek);
    expect(view.getToken()).toBe('tok');
    expect(view.getAuthState()).toBe('authenticated');
    expect(view.getCurrentUser()).toEqual(fakeUser);
    const signedOut = debugView(
      () => ({ status: 'unauthenticated', token: null, user: null }),
      peek,
    );
    expect(signedOut.getToken()).toBeNull();
    expect(peek).not.toHaveBeenCalled();
  });
});
