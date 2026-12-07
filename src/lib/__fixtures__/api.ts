import type { Article, Comment, Profile, User } from '../types';

/** A fetch Response stand-in: the client reads only ok, status and text(). */
export function reply(status: number, body: unknown): Response {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => text,
  } as Response;
}

export const fakeUser: User = {
  email: 'reader@example.com',
  token: 'fake.jwt.token',
  username: 'reader',
  bio: null,
  image: null,
};

export const fakeProfile: Profile = {
  username: 'writer',
  bio: 'Writes things',
  image: 'https://example.com/writer.png',
  following: false,
};

export const fakeArticle: Article = {
  slug: 'hello-world',
  title: 'Hello world',
  description: 'A first post',
  body: '# Hello\n\nIt works.',
  tagList: ['intro'],
  createdAt: '2016-02-18T03:22:56.637Z',
  updatedAt: '2016-02-18T03:48:35.824Z',
  favorited: false,
  favoritesCount: 3,
  author: fakeProfile,
};

export const fakeComment: Comment = {
  id: 7,
  createdAt: '2016-02-18T03:22:56.637Z',
  updatedAt: '2016-02-18T03:22:56.637Z',
  body: 'Nice post.',
  author: { username: 'reader', bio: null, image: null, following: false },
};
