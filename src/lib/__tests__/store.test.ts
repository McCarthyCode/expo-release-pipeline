import { fakeUser } from '../__fixtures__/api';
import { memoryStorage } from '../__fixtures__/storage';
import { ApiError, type ApiClient } from '../api';
import { createAuthStore } from '../auth/store';

function fakeClient(overrides: Partial<ApiClient> = {}) {
  return {
    getCurrentUser: jest.fn(async () => fakeUser),
    login: jest.fn(async () => fakeUser),
    register: jest.fn(async () => fakeUser),
    ...overrides,
  } as unknown as ApiClient;
}

function setup(stored: string | null, client = fakeClient()) {
  const storage = memoryStorage(stored);
  let getToken: () => string | null = () => null;
  const store = createAuthStore({
    storage,
    createClient: (reader) => {
      getToken = reader;
      return client;
    },
  });
  return { store, storage, client, token: () => getToken() };
}

describe('createAuthStore', () => {
  it('starts loading, then restores the stored session and notifies', async () => {
    const { store, token } = setup('fake.jwt.token');
    const listener = jest.fn();
    store.subscribe(listener);
    expect(store.getSession().status).toBe('loading');
    await store.restore();
    expect(store.getSession()).toEqual({
      status: 'authenticated',
      token: fakeUser.token,
      user: fakeUser,
    });
    expect(token()).toBe(fakeUser.token);
    expect(listener).toHaveBeenCalled();
  });

  it('logs in: stores the token, then the client sends it', async () => {
    const { store, storage, client, token } = setup(null);
    await store.restore();
    expect(token()).toBeNull();
    await store.login('reader@example.com', 'pw');
    expect(client.login).toHaveBeenCalledWith('reader@example.com', 'pw');
    expect(storage.peek()).toBe(fakeUser.token);
    expect(store.getSession().status).toBe('authenticated');
    expect(token()).toBe(fakeUser.token);
  });

  it('registers the same way', async () => {
    const { store, storage, client } = setup(null);
    await store.register('reader', 'reader@example.com', 'pw');
    expect(client.register).toHaveBeenCalledWith('reader', 'reader@example.com', 'pw');
    expect(storage.peek()).toBe(fakeUser.token);
    expect(store.getSession().user).toEqual(fakeUser);
  });

  it('passes validation errors through and stays signed out', async () => {
    const error = new ApiError(422, { 'email or password': ['is invalid'] });
    const { store, storage } = setup(
      null,
      fakeClient({ login: jest.fn().mockRejectedValue(error) }),
    );
    await store.restore();
    await expect(store.login('a@example.com', 'bad')).rejects.toBe(error);
    expect(store.getSession().status).toBe('unauthenticated');
    expect(storage.set).not.toHaveBeenCalled();
  });

  it('logs out: forgets the session and the stored token', async () => {
    const { store, storage, token } = setup('fake.jwt.token');
    await store.restore();
    await store.logout();
    expect(store.getSession()).toEqual({ status: 'unauthenticated', token: null, user: null });
    expect(storage.peek()).toBeNull();
    expect(token()).toBeNull();
  });

  it("doesn't let a slow restore overwrite a sign-in", async () => {
    let finishRestore: () => void = () => undefined;
    const client = fakeClient({
      getCurrentUser: jest.fn(
        () =>
          new Promise<typeof fakeUser>((_resolve, reject) => {
            finishRestore = () => reject(new ApiError(500, { '': ['down'] }));
          }),
      ),
    });
    const { store } = setup('old', client);
    const restoring = store.restore();
    await Promise.resolve();
    await store.login('reader@example.com', 'pw');
    finishRestore();
    await restoring;
    expect(store.getSession().status).toBe('authenticated');
  });

  it('keeps an unavailable session, token included, while a retry is in flight', async () => {
    let answer: (user: typeof fakeUser) => void = () => undefined;
    const getCurrentUser = jest
      .fn()
      .mockRejectedValueOnce(new ApiError(503, { '': ['down'] }))
      .mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
    const { store, token } = setup('stored', fakeClient({ getCurrentUser }));
    await store.restore();
    expect(store.getSession()).toEqual({ status: 'unavailable', token: 'stored', user: null });

    const retrying = store.restore();
    while (getCurrentUser.mock.calls.length < 2) {
      await Promise.resolve();
    }
    expect(store.getSession().status).toBe('unavailable');
    expect(token()).toBe('stored');
    answer({ ...fakeUser, token: 'stored' });
    await retrying;
    expect(store.getSession()).toEqual({
      status: 'authenticated',
      token: 'stored',
      user: { ...fakeUser, token: 'stored' },
    });
  });

  it('stops notifying after unsubscribe', async () => {
    const { store } = setup(null);
    const listener = jest.fn();
    store.subscribe(listener)();
    await store.restore();
    expect(listener).not.toHaveBeenCalled();
  });
});
