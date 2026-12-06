import { memoryStorage } from '../__fixtures__/storage';
import { fakeUser } from '../__fixtures__/api';
import { ApiError, GENERAL_ERROR } from '../api';
import { restoreSession, SIGNED_OUT } from '../auth/session';

const userApi = (impl: (token?: string) => Promise<typeof fakeUser>) => ({
  getCurrentUser: jest.fn(impl),
});

describe('restoreSession', () => {
  it('is signed out without a stored token, and asks the server nothing', async () => {
    const api = userApi(async () => fakeUser);
    await expect(restoreSession(memoryStorage(), api)).resolves.toEqual(SIGNED_OUT);
    expect(api.getCurrentUser).not.toHaveBeenCalled();
  });

  it('signs in with the stored token when the server accepts it', async () => {
    const storage = memoryStorage('stored');
    const api = userApi(async () => ({ ...fakeUser, token: 'stored' }));
    const session = await restoreSession(storage, api);
    expect(api.getCurrentUser).toHaveBeenCalledWith('stored');
    expect(session).toEqual({
      status: 'authenticated',
      token: 'stored',
      user: { ...fakeUser, token: 'stored' },
    });
    expect(storage.set).not.toHaveBeenCalled();
  });

  it('stores a refreshed token the server returns', async () => {
    const storage = memoryStorage('stored');
    const api = userApi(async () => ({ ...fakeUser, token: 'refreshed' }));
    const session = await restoreSession(storage, api);
    expect(session.token).toBe('refreshed');
    expect(storage.peek()).toBe('refreshed');
  });

  it.each([400, 401, 403, 404, 422])('drops the token on a %i', async (status) => {
    const storage = memoryStorage('stored');
    const api = userApi(async () => {
      throw new ApiError(status, { token: ['is invalid'] });
    });
    await expect(restoreSession(storage, api)).resolves.toEqual(SIGNED_OUT);
    expect(storage.peek()).toBeNull();
  });

  it.each([
    ['a 500', new ApiError(500, { [GENERAL_ERROR]: ['down'] })],
    ['a network failure', new ApiError(0, { [GENERAL_ERROR]: ['offline'] })],
    ['an unreadable 200', new ApiError(200, { [GENERAL_ERROR]: ['bad json'] })],
    ['an unexpected error', new Error('boom')],
  ])('keeps the token and reports unavailable on %s', async (_name, error) => {
    const storage = memoryStorage('stored');
    const api = userApi(async () => {
      throw error;
    });
    await expect(restoreSession(storage, api)).resolves.toEqual({
      status: 'unavailable',
      token: 'stored',
      user: null,
    });
    expect(storage.remove).not.toHaveBeenCalled();
  });

  it("doesn't remove a token that a sign-in stored meanwhile", async () => {
    const storage = memoryStorage('old');
    const api = userApi(async () => {
      await storage.set('new');
      throw new ApiError(401, { token: ['is invalid'] });
    });
    await restoreSession(storage, api);
    expect(storage.peek()).toBe('new');
  });

  it('treats unreadable storage as no token', async () => {
    const storage = memoryStorage();
    storage.get.mockRejectedValueOnce(new Error('keychain locked'));
    await expect(
      restoreSession(
        storage,
        userApi(async () => fakeUser),
      ),
    ).resolves.toEqual(SIGNED_OUT);
  });
});
