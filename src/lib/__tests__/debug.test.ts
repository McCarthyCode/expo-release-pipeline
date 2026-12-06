import { fakeUser } from '../__fixtures__/api';
import { installDebugInterface, type ConduitDebug } from '../auth/debug';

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
