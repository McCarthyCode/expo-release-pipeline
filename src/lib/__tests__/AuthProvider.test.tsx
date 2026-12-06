import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Pressable, Text } from 'react-native';

import { fakeArticle, fakeUser, reply } from '../__fixtures__/api';
import { memoryStorage } from '../__fixtures__/storage';
import { createApiClient } from '../api';
import { AuthProvider, useAuth } from '../auth/AuthProvider';
import { useApiResource } from '../auth/useApiResource';

const BASE = 'https://api.test/api';

/** A fake fetch: GET /user answers when `answerUser` is called. */
function fakeServer() {
  let answerUser: () => void = () => undefined;
  const fetch = jest.fn((url: string, _init?: RequestInit) => {
    if (url === `${BASE}/user`) {
      return new Promise<Response>((resolve) => {
        answerUser = () => resolve(reply(200, { user: fakeUser }));
      });
    }
    return Promise.resolve(reply(200, { articles: [fakeArticle], articlesCount: 1 }));
  });
  const articleCalls = () =>
    fetch.mock.calls
      .filter(([url]) => url.startsWith(`${BASE}/articles`))
      .map(([, init]) => (init?.headers as Record<string, string>).Authorization);
  return { fetch, articleCalls, answerUser: () => answerUser() };
}

function Feed() {
  const { status, logout } = useAuth();
  const { data } = useApiResource('global', (api) => api.listArticles({ limit: 10 }));
  return (
    <>
      <Text>{status}</Text>
      <Text>{data ? `${data.articlesCount} articles` : 'no data'}</Text>
      <Pressable onPress={() => void logout()}>
        <Text>log out</Text>
      </Pressable>
    </>
  );
}

function renderApp(stored: string | null, server: ReturnType<typeof fakeServer>) {
  return render(
    <AuthProvider
      storage={memoryStorage(stored)}
      createClient={(getToken) =>
        createApiClient({ baseUrl: BASE, getToken, fetch: server.fetch })
      }>
      <Feed />
    </AuthProvider>,
  );
}

describe('AuthProvider with useApiResource', () => {
  it('holds reads until the stored session is restored, then sends the token', async () => {
    const server = fakeServer();
    await renderApp(fakeUser.token, server);
    expect(screen.getByText('loading')).toBeTruthy();
    expect(screen.getByText('no data')).toBeTruthy();
    expect(server.articleCalls()).toEqual([]);

    await act(async () => server.answerUser());
    await waitFor(() => expect(screen.getByText('1 articles')).toBeTruthy());
    expect(screen.getByText('authenticated')).toBeTruthy();
    expect(server.articleCalls()).toEqual([`Token ${fakeUser.token}`]);
  });

  it('loads again without the token after logout', async () => {
    const server = fakeServer();
    await renderApp(fakeUser.token, server);
    await act(async () => server.answerUser());
    await waitFor(() => expect(screen.getByText('1 articles')).toBeTruthy());

    await fireEvent.press(screen.getByText('log out'));
    await waitFor(() => expect(screen.getByText('unauthenticated')).toBeTruthy());
    await waitFor(() =>
      expect(server.articleCalls()).toEqual([`Token ${fakeUser.token}`, undefined]),
    );
  });

  it('loads anonymously at once without a stored token', async () => {
    const server = fakeServer();
    await renderApp(null, server);
    await waitFor(() => expect(screen.getByText('1 articles')).toBeTruthy());
    expect(server.articleCalls()).toEqual([undefined]);
  });
});
