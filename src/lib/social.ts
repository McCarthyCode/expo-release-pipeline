import { useAuth } from './auth/AuthProvider';
import type { Article, Profile } from './types';
import { useAction } from './useAction';

/** Applies a change to a value held elsewhere (a useLocalCopy setter, say). */
export type Updater<T> = (update: (current: T) => T) => void;

/**
 * Takes the favourite state from the server's reply and keeps the rest of the
 * article as it was (list replies, for one, carry no body).
 */
export function withFavorite(
  article: Article,
  reply: Pick<Article, 'favorited' | 'favoritesCount'>,
) {
  return { ...article, favorited: reply.favorited, favoritesCount: reply.favoritesCount };
}

/** Takes the follow state from the server's reply. */
export function withFollowing(profile: Profile, reply: Pick<Profile, 'following'>): Profile {
  return { ...profile, following: reply.following };
}

/** True when the signed-in user wrote this (their own articles, comments, profile). */
export function isOwn(author: { username: string } | null | undefined, username?: string | null) {
  return !!author && !!username && author.username === username;
}

/**
 * Favourites or unfavourites `article` and reports the server's new state
 * through `update`. Errors are kept in `errors`; the article stays as it was.
 */
export function useFavorite(article: Article, update: Updater<Article>) {
  const { api } = useAuth();
  const action = useAction();
  const toggle = () =>
    action.run(async () => {
      const reply = article.favorited
        ? await api.unfavorite(article.slug)
        : await api.favorite(article.slug);
      update((current) => withFavorite(current, reply));
    });
  return { toggle, busy: action.busy, errors: action.errors };
}

/** Follows or unfollows `profile`, reporting the server's new state through `update`. */
export function useFollow(profile: Profile, update: Updater<Profile>) {
  const { api } = useAuth();
  const action = useAction();
  const toggle = () =>
    action.run(async () => {
      const reply = profile.following
        ? await api.unfollow(profile.username)
        : await api.follow(profile.username);
      update((current) => withFollowing(current, reply));
    });
  return { toggle, busy: action.busy, errors: action.errors };
}
