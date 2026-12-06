import type { Article, ArticleList, Comment, ErrorMap, Profile, User } from './types';

/**
 * The key for an error that belongs to no field (network failures, server
 * errors, unreadable responses). Its messages are shown without a prefix.
 */
export const GENERAL_ERROR = '';

/**
 * A failed API call. `errors` follows the RealWorld error format,
 * `{"errors": {"email": ["is invalid"]}}`; `status` is the HTTP status, or 0
 * when the server couldn't be reached.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly errors: ErrorMap;

  constructor(status: number, errors: ErrorMap) {
    super(formatErrors(errors).join('; '));
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }

  /** The errors as sentences for the UI, such as "email is invalid". */
  get messages(): string[] {
    return formatErrors(this.errors);
  }

  /** True for a 4xx response: the server read the request and refused it. */
  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }
}

/** Turns an error map into display strings: "<field> <message>". */
export function formatErrors(errors: ErrorMap): string[] {
  return Object.entries(errors).flatMap(([field, messages]) =>
    messages.map((message) => (field === GENERAL_ERROR ? message : `${field} ${message}`)),
  );
}

/** Any thrown value as display strings, for screens that show errors. */
export function errorMessages(error: unknown): string[] {
  if (error instanceof ApiError) {
    return error.messages;
  }
  return ['Something went wrong. Please try again.'];
}

function statusMessage(status: number): string {
  if (status === 401) return 'You need to sign in to do that.';
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return 'Not found.';
  if (status >= 500) return `The server had a problem (${status}). Please try again later.`;
  return `The request failed (${status}).`;
}

/** Reads the `errors` object of an error response, whatever shape it has. */
export function parseErrorBody(status: number, text: string): ErrorMap {
  const errors: ErrorMap = {};
  try {
    const raw: unknown = JSON.parse(text);
    const map = raw && typeof raw === 'object' ? (raw as { errors?: unknown }).errors : undefined;
    if (map && typeof map === 'object' && !Array.isArray(map)) {
      for (const [field, value] of Object.entries(map)) {
        const list = (Array.isArray(value) ? value : [value]).filter(
          (item): item is string => typeof item === 'string' && item.length > 0,
        );
        if (list.length > 0) {
          errors[field] = list;
        }
      }
    }
  } catch {
    // Not JSON: fall through to the generic message.
  }
  if (Object.keys(errors).length === 0) {
    errors[GENERAL_ERROR] = [statusMessage(status)];
  }
  return errors;
}

export interface ArticleQuery {
  tag?: string;
  author?: string;
  favorited?: string;
  limit?: number;
  offset?: number;
}

export interface PageQuery {
  limit?: number;
  offset?: number;
}

interface Reply {
  status: number;
  data: unknown;
}

type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

export interface ApiClientOptions {
  /** The API base URL, without a trailing slash (see `@/lib/config`). */
  baseUrl: string;
  /** The JWT to send, or null when signed out. Read on every request. */
  getToken: () => string | null;
  fetch?: Fetch;
}

interface RequestOptions {
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  /** Sends this token instead of `getToken()`'s. */
  token?: string | null;
}

/** Throws unless `data[key]` is an object or array, then returns it. */
function pick<T>(status: number, data: unknown, key: string): T {
  const value =
    data && typeof data === 'object' ? (data as Record<string, unknown>)[key] : undefined;
  if (value === null || typeof value !== 'object') {
    throw new ApiError(status, {
      [GENERAL_ERROR]: ['The server sent a response the app could not read.'],
    });
  }
  return value as T;
}

function segment(value: string): string {
  return encodeURIComponent(value);
}

/** A typed client for the RealWorld endpoints this app reads and signs in with. */
export function createApiClient(options: ApiClientOptions) {
  const doFetch: Fetch = options.fetch ?? ((input, init) => fetch(input, init));

  async function request(method: string, path: string, opts: RequestOptions = {}): Promise<Reply> {
    let url = `${options.baseUrl}${path}`;
    if (opts.query) {
      const params = Object.entries(opts.query)
        .filter(
          (entry): entry is [string, string | number] => entry[1] !== undefined && entry[1] !== '',
        )
        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
      if (params.length > 0) {
        url += `?${params.join('&')}`;
      }
    }

    const headers: Record<string, string> = { Accept: 'application/json' };
    const token = opts.token !== undefined ? opts.token : options.getToken();
    if (token) {
      headers.Authorization = `Token ${token}`;
    }
    let body: string | undefined;
    if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(opts.body);
    }

    let response: Response;
    let text: string;
    try {
      response = await doFetch(url, { method, headers, body });
      text = await response.text();
    } catch {
      throw new ApiError(0, {
        [GENERAL_ERROR]: ['Unable to connect to the server. Check your connection and try again.'],
      });
    }

    if (!response.ok) {
      throw new ApiError(response.status, parseErrorBody(response.status, text));
    }
    if (text.trim() === '') {
      throw new ApiError(response.status, {
        [GENERAL_ERROR]: ['The server sent an empty response.'],
      });
    }
    try {
      return { status: response.status, data: JSON.parse(text) as unknown };
    } catch {
      throw new ApiError(response.status, {
        [GENERAL_ERROR]: ['The server sent a response the app could not read.'],
      });
    }
  }

  async function call<T>(
    method: string,
    path: string,
    key: string,
    opts?: RequestOptions,
  ): Promise<T> {
    const reply = await request(method, path, opts);
    return pick<T>(reply.status, reply.data, key);
  }

  const get = <T>(path: string, key: string, opts?: RequestOptions) =>
    call<T>('GET', path, key, opts);

  async function articleList(path: string, query: ArticleQuery | PageQuery): Promise<ArticleList> {
    const { status, data } = await request('GET', path, { query: { ...query } });
    const articles = pick<Article[]>(status, data, 'articles');
    const count = (data as { articlesCount?: unknown }).articlesCount;
    return {
      articles: Array.isArray(articles) ? articles : [],
      articlesCount: typeof count === 'number' ? count : articles.length,
    };
  }

  return {
    /** GET /articles: the global feed, filtered by tag, author or favoriter. */
    listArticles: (query: ArticleQuery = {}) => articleList('/articles', query),
    /** GET /articles/feed: articles by followed authors. Needs a token. */
    feed: (query: PageQuery = {}) => articleList('/articles/feed', query),
    /** GET /tags */
    getTags: () => get<string[]>('/tags', 'tags'),
    /** GET /articles/:slug */
    getArticle: (slug: string) => get<Article>(`/articles/${segment(slug)}`, 'article'),
    /** GET /articles/:slug/comments */
    getComments: (slug: string) =>
      get<Comment[]>(`/articles/${segment(slug)}/comments`, 'comments'),
    /** GET /profiles/:username */
    getProfile: (username: string) => get<Profile>(`/profiles/${segment(username)}`, 'profile'),
    /** GET /user: the signed-in user. Pass `token` to check one not yet in use. */
    getCurrentUser: (token?: string) =>
      get<User>('/user', 'user', token === undefined ? {} : { token }),
    /** POST /users/login */
    login: (email: string, password: string) =>
      call<User>('POST', '/users/login', 'user', { body: { user: { email, password } } }),
    /** POST /users */
    register: (username: string, email: string, password: string) =>
      call<User>('POST', '/users', 'user', { body: { user: { username, email, password } } }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
