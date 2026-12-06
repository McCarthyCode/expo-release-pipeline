import { ApiError, createApiClient, formatErrors, GENERAL_ERROR, parseErrorBody } from '../api';
import { fakeArticle, fakeProfile, fakeUser, reply } from '../__fixtures__/api';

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
    expect(error.messages[0]).toMatch(/Couldn't reach the server/);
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
