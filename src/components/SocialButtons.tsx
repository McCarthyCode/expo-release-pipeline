import { StyleSheet } from 'react-native';

import type { Article, Profile } from '@/lib/types';

import { Button, Txt } from './ui/primitives';
import { colors } from './ui/theme';

/**
 * The favourite button: outlined when not favourited (`.btn-outline-primary`),
 * filled when it is (`.btn-primary`). With `label` (the article page) it reads
 * "Favorite Article (N)" or "Unfavorite Article (N)"; without (feed cards) it
 * shows only the count.
 */
export function FavoriteButton({
  article,
  onPress,
  busy,
  label,
}: {
  article: Article;
  onPress: () => void;
  busy?: boolean;
  label?: boolean;
}) {
  const fill = article.favorited ? 'btn-primary' : 'btn-outline-primary';
  const text = label
    ? ` ${article.favorited ? 'Unfavorite' : 'Favorite'} Article (${article.favoritesCount})`
    : ` ${article.favoritesCount}`;
  return (
    <Button
      className={label ? `btn btn-sm ${fill}` : `btn btn-sm ${fill} pull-xs-right`}
      onPress={onPress}
      disabled={busy}
      ns={[styles.button, styles.favorite, article.favorited && styles.favorited]}
      textNs={[styles.text, styles.favoriteText, article.favorited && styles.filledText]}>
      <Txt tag="i" className="ion-heart" />
      {text}
    </Button>
  );
}

/** "Follow <name>" or "Unfollow <name>", outlined until followed. */
export function FollowButton({
  profile,
  onPress,
  busy,
}: {
  profile: Profile;
  onPress: () => void;
  busy?: boolean;
}) {
  const fill = profile.following ? 'btn-secondary' : 'btn-outline-secondary';
  return (
    <Button
      className={`btn btn-sm ${fill} action-btn`}
      onPress={onPress}
      disabled={busy}
      ns={[styles.button, styles.follow, profile.following && styles.followed]}
      textNs={[styles.text, styles.followText, profile.following && styles.filledText]}>
      <Txt tag="i" className="ion-plus-round" />
      {` ${profile.following ? 'Unfollow' : 'Follow'} ${profile.username}`}
    </Button>
  );
}

export const buttonStyles = StyleSheet.create({
  outlineSecondary: {
    alignSelf: 'auto',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#999',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  outlineSecondaryText: { color: '#999', fontSize: 14 },
  outlineDanger: {
    alignSelf: 'auto',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.danger,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  outlineDangerText: { color: colors.danger, fontSize: 14 },
});

const styles = StyleSheet.create({
  button: {
    alignSelf: 'auto',
    backgroundColor: 'transparent',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: 6,
  },
  text: { fontSize: 14 },
  favorite: { borderColor: colors.primary },
  favorited: { backgroundColor: colors.primary },
  favoriteText: { color: colors.primary },
  follow: { borderColor: '#999' },
  followed: { backgroundColor: '#999' },
  followText: { color: '#999' },
  filledText: { color: '#fff' },
});
