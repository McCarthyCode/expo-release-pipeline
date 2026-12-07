import { ApiError, createApiClient, formatErrors, GENERAL_ERROR, parseErrorBody } from '../api';
import { fakeArticle, fakeComment, fakeProfile, fakeUser, reply } from '../__fixtures__/api';

const BASE = 'https://api.test/api';

function setup(responses: (Response | Error)[], token: string | null = null) {
  const fetch = jest.fn(async (_url: string, _init?: RequestInit) => {
    const next = responses.shift();
    if (!next) throw new Error('unexpected request');
    if (next instanceof Error) throw next;
    return next;
  });
  const api = createApiClient({ baseUrl: BASE, getToken: () => token, fetch });
  const call = (index = 0) => {
    const [url, init] = fetch.mock.calls[index];
    return {
      url,
      init: init as RequestInit,
      headers: (init as RequestInit).headers as Record<string, string>,
    };
  };
  return { api, fetch, call };
}

describe('createApiClient requests', () => {
  it('lists articles with only the given query parameters', async () => {
    const { api, call } = setup([reply(200, { articles: [fakeArticle], articlesCount: 11 })]);
    const result = await api.listArticles({ tag: 'a b', limit: 10, offset: 0, author: undefined });
    expect(call().url).toBe(`${BASE}/articles?tag=a%20b&limit=10&offset=0`);
    expect(call().init.method).toBe('GET');
    expect(result).toEqual({ articles: [fakeArticle], articlesCount: 11 });
  });

  it('reads the feed, tags, an article, its comments and a profile', async () => {
    const { api, call } = setup([
      reply(200, { articles: [], articlesCount: 0 }),
      reply(200, { tags: ['x', 'y'] }),
      reply(200, { article: fakeArticle }),
      reply(200, { comments: [] }),
      reply(200, { profile: fakeProfile }),
    ]);
    await expect(api.feed({ limit: 10, offset: 20 })).resolves.toEqual({
      articles: [],
      articlesCount: 0,
    });
    await expect(api.getTags()).resolves.toEqual(['x', 'y']);
    await expect(api.getArticle('a/b')).resolves.toEqual(fakeArticle);
    await expect(api.getComments('hello-world')).resolves.toEqual([]);
    await expect(api.getProfile('jo hn')).resolves.toEqual(fakeProfile);
    expect(call(0).url).toBe(`${BASE}/articles/feed?limit=10&offset=20`);
    expect(call(1).url).toBe(`${BASE}/tags`);
    expect(call(2).url).toBe(`${BASE}/articles/a%2Fb`);
    expect(call(3).url).toBe(`${BASE}/articles/hello-world/comments`);
    expect(call(4).url).toBe(`${BASE}/profiles/jo%20hn`);
  });

  it('posts login and register bodies as JSON', async () => {
    const { api, call } = setup([reply(200, { user: fakeUser }), reply(201, { user: fakeUser })]);
    await expect(api.login('a@example.com', 'pw')).resolves.toEqual(fakeUser);
    await expect(api.register('a', 'a@example.com', 'pw')).resolves.toEqual(fakeUser);
    expect(call(0).url).toBe(`${BASE}/users/login`);
    expect(call(0).init.method).toBe('POST');
    expect(call(0).headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(call(0).init.body as string)).toEqual({
      user: { email: 'a@example.com', password: 'pw' },
    });
    expect(call(1).url).toBe(`${BASE}/users`);
    expect(JSON.parse(call(1).init.body as string)).toEqual({
      user: { username: 'a', email: 'a@example.com', password: 'pw' },
    });
  });

  it('sends "Authorization: Token <jwt>" only when there is a token', async () => {
    const signedIn = setup([reply(200, { tags: [] })], 'abc.def');
    await signedIn.api.getTags();
    expect(signedIn.call().headers.Authorization).toBe('Token abc.def');

    const signedOut = setup([reply(200, { tags: [] })]);
    await signedOut.api.getTags();
    expect(signedOut.call().headers.Authorization).toBeUndefined();
  });

  it('checks a given token with GET /user, overriding the current one', async () => {
    const { api, call } = setup([reply(200, { user: fakeUser })], 'current');
    await expect(api.getCurrentUser('stored')).resolves.toEqual(fakeUser);
    expect(call().url).toBe(`${BASE}/user`);
    expect(call().headers.Authorization).toBe('Token stored');
  });
});

describe('createApiClient writes', () => {
  const input = { title: 'T', description: 'D', body: 'B', tagList: [] };

  it('creates, updates and deletes an article', async () => {
    const { api, call } = setup(
      [reply(201, { article: fakeArticle }), reply(200, { article: fakeArticle }), reply(204, '')],
      'jwt',
    );
    await expect(api.createArticle(input)).resolves.toEqual(fakeArticle);
    await expect(api.updateArticle('a b', input)).resolves.toEqual(fakeArticle);
    await expect(api.deleteArticle('a b')).resolves.toBeUndefined();
    expect(call(0).url).toBe(`${BASE}/articles`);
    expect(call(0).init.method).toBe('POST');
    expect(JSON.parse(call(0).init.body as string)).toEqual({ article: input });
    expect(call(1).url).toBe(`${BASE}/articles/a%20b`);
    expect(call(1).init.method).toBe('PUT');
    // An edit that removes every tag still sends tagList: [].
    expect(JSON.parse(call(1).init.body as string).article.tagList).toEqual([]);
    expect(call(2).url).toBe(`${BASE}/articles/a%20b`);
    expect(call(2).init.method).toBe('DELETE');
    expect(call(2).init.body).toBeUndefined();
    expect(call(2).headers.Authorization).toBe('Token jwt');
  });

  it('accepts any 2xx for a delete, with or without a body', async () => {
    const { api } = setup([reply(200, {}), reply(200, 'not json'), reply(202, '')]);
    await expect(api.deleteArticle('x')).resolves.toBeUndefined();
    await expect(api.deleteComment('x', 1)).resolves.toBeUndefined();
    await expect(api.deleteComment('x', 2)).resolves.toBeUndefined();
  });

  it('rejects a failed delete with the server errors', async () => {
    const { api } = setup([
      reply(403, { errors: { message: ['You are not authorized'] } }),
      new TypeError('Failed to fetch'),
    ]);
    await expect(api.deleteComment('x', 1)).rejects.toMatchObject({
      status: 403,
      messages: ['message You are not authorized'],
    });
    await expect(api.deleteArticle('x')).rejects.toMatchObject({ status: 0 });
  });

  it('favorites and unfavorites', async () => {
    const favorited = { ...fakeArticle, favorited: true, favoritesCount: 4 };
    const { api, call } = setup([
      reply(200, { article: favorited }),
      reply(200, { article: fakeArticle }),
    ]);
    await expect(api.favorite('hello-world')).resolves.toEqual(favorited);
    await expect(api.unfavorite('hello-world')).resolves.toEqual(fakeArticle);
    expect(call(0).url).toBe(`${BASE}/articles/hello-world/favorite`);
    expect(call(0).init.method).toBe('POST');
    expect(call(0).init.body).toBeUndefined();
    expect(call(1).url).toBe(`${BASE}/articles/hello-world/favorite`);
    expect(call(1).init.method).toBe('DELETE');
  });

  it('posts and deletes comments', async () => {
    const { api, call } = setup([reply(201, { comment: fakeComment }), reply(204, '')]);
    await expect(api.addComment('hello-world', 'Nice')).resolves.toEqual(fakeComment);
    await api.deleteComment('hello-world', 7);
    expect(call(0).url).toBe(`${BASE}/articles/hello-world/comments`);
    expect(call(0).init.method).toBe('POST');
    expect(JSON.parse(call(0).init.body as string)).toEqual({ comment: { body: 'Nice' } });
    expect(call(1).url).toBe(`${BASE}/articles/hello-world/comments/7`);
    expect(call(1).init.method).toBe('DELETE');
  });

  it('follows and unfollows', async () => {
    const followed = { ...fakeProfile, following: true };
    const { api, call } = setup([
      reply(200, { profile: followed }),
      reply(200, { profile: fakeProfile }),
    ]);
    await expect(api.follow('jo hn')).resolves.toEqual(followed);
    await expect(api.unfollow('jo hn')).resolves.toEqual(fakeProfile);
    expect(call(0).url).toBe(`${BASE}/profiles/jo%20hn/follow`);
    expect(call(0).init.method).toBe('POST');
    expect(call(1).url).toBe(`${BASE}/profiles/jo%20hn/follow`);
    expect(call(1).init.method).toBe('DELETE');
  });

  it('updates the user with PUT /user', async () => {
    const { api, call } = setup([reply(200, { user: { ...fakeUser, bio: 'Hi' } })]);
    await expect(api.updateUser({ bio: 'Hi', image: '' })).resolves.toEqual({
      ...fakeUser,
      bio: 'Hi',
    });
    expect(call().url).toBe(`${BASE}/user`);
    expect(call().init.method).toBe('PUT');
    expect(JSON.parse(call().init.body as string)).toEqual({ user: { bio: 'Hi', image: '' } });
  });

  it('rejects a write whose reply is empty or wrongly shaped', async () => {
    const { api } = setup([reply(200, ''), reply(200, { article: null })]);
    await expect(api.favorite('x')).rejects.toMatchObject({
      messages: ['The server sent an empty response.'],
    });
    await expect(api.createArticle(input)).rejects.toMatchObject({
      messages: ['The server sent a response the app could not read.'],
    });
  });
});

describe('createApiClient errors', () => {
  async function failure(response: Response | Error) {
    const { api } = setup([response]);
    try {
      await api.getTags();
    } catch (error) {
      return error as ApiError;
    }
    throw new Error('expected a failure');
  }

  it('surfaces the RealWorld error format', async () => {
    const error = await failure(
      reply(422, { errors: { email: ['is invalid'], password: ["can't be blank"] } }),
    );
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(422);
    expect(error.isClientError).toBe(true);
    expect(error.errors).toEqual({ email: ['is invalid'], password: ["can't be blank"] });
    expect(error.messages).toEqual(['email is invalid', "password can't be blank"]);
    expect(error.message).toBe("email is invalid; password can't be blank");
  });

  it('reports a network failure with status 0', async () => {
    const error = await failure(new TypeError('Failed to fetch'));
    expect(error.status).toBe(0);
    expect(error.isClientError).toBe(false);
    expect(error.messages[0]).toMatch(/^Unable to connect/);
  });

  it('describes a server error without an errors object', async () => {
    const error = await failure(reply(500, '<html>oops</html>'));
    expect(error.status).toBe(500);
    expect(error.isClientError).toBe(false);
    expect(error.messages).toEqual(['The server had a problem (500). Please try again later.']);
  });

  it('rejects an empty, malformed or wrongly shaped success reply', async () => {
    expect((await failure(reply(204, ''))).messages).toEqual([
      'The server sent an empty response.',
    ]);
    expect((await failure(reply(200, '{ invalid json }}}'))).messages).toEqual([
      'The server sent a response the app could not read.',
    ]);
    const wrongShape = await failure(reply(200, { nope: true }));
    expect(wrongShape.status).toBe(200);
    expect(wrongShape.messages).toEqual(['The server sent a response the app could not read.']);
  });
});

describe('parseErrorBody and formatErrors', () => {
  it('accepts single strings and drops non-string messages', () => {
    expect(
      parseErrorBody(403, JSON.stringify({ errors: { article: 'is locked', x: [1, ''] } })),
    ).toEqual({
      article: ['is locked'],
    });
  });

  it('falls back to a message for the status', () => {
    expect(parseErrorBody(401, '')).toEqual({
      [GENERAL_ERROR]: ['You need to sign in to do that.'],
    });
    expect(parseErrorBody(404, '{"errors": []}')).toEqual({ [GENERAL_ERROR]: ['Not found.'] });
    expect(parseErrorBody(418, 'null')).toEqual({ [GENERAL_ERROR]: ['The request failed (418).'] });
  });

  it('prefixes field messages with the field name only', () => {
    expect(
      formatErrors({ 'email or password': ['is invalid'], [GENERAL_ERROR]: ['Try later.'] }),
    ).toEqual(['email or password is invalid', 'Try later.']);
  });
});
