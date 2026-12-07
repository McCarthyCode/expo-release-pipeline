import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useState, type ReactNode } from 'react';

import { fakeArticle, fakeProfile, reply } from '../__fixtures__/api';
import { memoryStorage } from '../__fixtures__/storage';
import { createApiClient } from '../api';
import { AuthProvider } from '../auth/AuthProvider';
import { isOwn, useFavorite, useFollow, withFavorite, withFollowing } from '../social';
import type { Article, Profile } from '../types';

const BASE = 'https://api.test/api';

describe('withFavorite and withFollowing', () => {
  it('take only the new state from the reply', () => {
    const listed = { ...fakeArticle, body: undefined };
    const reply = { ...fakeArticle, title: 'Other', favorited: true, favoritesCount: 4 };
    expect(withFavorite(listed, reply)).toEqual({ ...listed, favorited: true, favoritesCount: 4 });
    const followed: Profile = { ...fakeProfile, bio: 'x', following: true };
    expect(withFollowing(fakeProfile, followed)).toEqual({
      ...fakeProfile,
      following: true,
    });
  });
});

describe('isOwn', () => {
  it('matches the signed-in username only', () => {
    expect(isOwn({ username: 'a' }, 'a')).toBe(true);
    expect(isOwn({ username: 'a' }, 'b')).toBe(false);
    expect(isOwn({ username: 'a' }, null)).toBe(false);
    expect(isOwn(undefined, 'a')).toBe(false);
  });
});

function setup(respond: (url: string, init?: RequestInit) => Promise<Response>) {
  const fetch = jest.fn(respond);
  // Signed out: the hooks don't check, the screens do (useSignInFirst).
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AuthProvider
      storage={memoryStorage(null)}
      createClient={(getToken) => createApiClient({ baseUrl: BASE, getToken, fetch })}>
      {children}
    </AuthProvider>
  );
  return { fetch, wrapper };
}

function useFavoriteState(initial: Article) {
  const [article, setArticle] = useState(initial);
  return { article, ...useFavorite(article, setArticle) };
}

function useFollowState(initial: Profile) {
  const [profile, setProfile] = useState(initial);
  return { profile, ...useFollow(profile, setProfile) };
}

describe('useFavorite', () => {
  it('favorites, then unfavorites, updating the count from the server', async () => {
    const { fetch, wrapper } = setup(async (_url, init) =>
      init?.method === 'POST'
        ? reply(200, { article: { ...fakeArticle, favorited: true, favoritesCount: 4 } })
        : reply(200, { article: { ...fakeArticle, favorited: false, favoritesCount: 3 } }),
    );
    const { result } = await renderHook(() => useFavoriteState(fakeArticle), { wrapper });

    await act(async () => {
      await result.current.toggle();
    });
    expect(result.current.article).toMatchObject({ favorited: true, favoritesCount: 4 });
    expect(fetch).toHaveBeenLastCalledWith(
      `${BASE}/articles/hello-world/favorite`,
      expect.objectContaining({ method: 'POST' }),
    );

    await act(async () => {
      await result.current.toggle();
    });
    expect(result.current.article).toMatchObject({ favorited: false, favoritesCount: 3 });
    expect(fetch).toHaveBeenLastCalledWith(
      `${BASE}/articles/hello-world/favorite`,
      expect.objectContaining({ method: 'DELETE' }),
    );
    expect(result.current.article.body).toBe(fakeArticle.body);
  });

  it('keeps the article as it was and reports the error when the request fails', async () => {
    const { wrapper } = setup(async () => {
      throw new TypeError('Failed to fetch');
    });
    const { result } = await renderHook(() => useFavoriteState(fakeArticle), { wrapper });
    await act(async () => {
      await result.current.toggle();
    });
    expect(result.current.article).toBe(fakeArticle);
    expect(result.current.errors[0]).toMatch(/^Unable to connect/);
    expect(result.current.busy).toBe(false);
  });

  it('reports busy while the request is in flight', async () => {
    let answer: () => void = () => undefined;
    const { wrapper } = setup(
      () =>
        new Promise((resolve) => {
          answer = () => resolve(reply(200, { article: { ...fakeArticle, favorited: true } }));
        }),
    );
    const { result } = await renderHook(() => useFavoriteState(fakeArticle), { wrapper });
    let toggling!: Promise<boolean>;
    await act(async () => {
      toggling = result.current.toggle();
    });
    await waitFor(() => expect(result.current.busy).toBe(true));
    await act(async () => {
      answer();
      await toggling;
    });
    expect(result.current.busy).toBe(false);
    expect(result.current.article.favorited).toBe(true);
  });
});

describe('useFollow', () => {
  it('follows, then unfollows', async () => {
    const { fetch, wrapper } = setup(async (_url, init) =>
      reply(200, { profile: { ...fakeProfile, following: init?.method === 'POST' } }),
    );
    const { result } = await renderHook(() => useFollowState(fakeProfile), { wrapper });

    await act(async () => {
      await result.current.toggle();
    });
    expect(result.current.profile.following).toBe(true);
    expect(fetch).toHaveBeenLastCalledWith(
      `${BASE}/profiles/writer/follow`,
      expect.objectContaining({ method: 'POST' }),
    );

    await act(async () => {
      await result.current.toggle();
    });
    expect(result.current.profile.following).toBe(false);
    expect(fetch).toHaveBeenLastCalledWith(
      `${BASE}/profiles/writer/follow`,
      expect.objectContaining({ method: 'DELETE' }),
    );
  });

  it('stays unfollowed when the server refuses', async () => {
    const { wrapper } = setup(async () =>
      reply(403, { errors: { message: ['You cannot follow this user'] } }),
    );
    const { result } = await renderHook(() => useFollowState(fakeProfile), { wrapper });
    await act(async () => {
      await result.current.toggle();
    });
    expect(result.current.profile.following).toBe(false);
    expect(result.current.errors).toEqual(['message You cannot follow this user']);
  });
});
