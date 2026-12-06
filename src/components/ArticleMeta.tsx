import { StyleSheet } from 'react-native';

import { formatDate } from '@/lib/format';
import type { Article } from '@/lib/types';

import { A, Box, Button, Img, Txt } from './ui/primitives';
import { colors } from './ui/theme';

/**
 * Author, date and favourite count. Read-only here: favouriting arrives with
 * the writing and social features.
 */
export function ArticleMeta({
  article,
  light,
  children,
}: {
  article: Article;
  light?: boolean;
  children?: React.ReactNode;
}) {
  const profileHref = `/profile/${encodeURIComponent(article.author.username)}`;
  return (
    <Box className="article-meta" ns={styles.meta}>
      <A href={profileHref} ns={styles.avatar}>
        <Img src={article.author.image} size={32} />
      </A>
      <Box className="info" ns={styles.info}>
        <A href={profileHref} className="author" ns={[styles.author, light && styles.light]}>
          {article.author.username}
        </A>
        <Txt className="date" ns={styles.date}>
          {formatDate(article.createdAt)}
        </Txt>
      </Box>
      {children}
    </Box>
  );
}

/** The favourite count, styled by whether the user has favourited it. */
export function FavoriteCount({ article, label }: { article: Article; label?: string }) {
  const className = article.favorited ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-outline-primary';
  return (
    <Button
      className={label ? className : `${className} pull-xs-right`}
      disabled
      ns={[styles.favorite, article.favorited && styles.favorited]}
      textNs={[styles.favoriteText, article.favorited && styles.favoritedText]}>
      <Txt tag="i" className="ion-heart" />
      {label ? ` ${label} (${article.favoritesCount})` : ` ${article.favoritesCount}`}
    </Button>
  );
}

const styles = StyleSheet.create({
  meta: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
  avatar: { marginRight: 8 },
  info: { flex: 1 },
  author: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  light: { color: '#fff' },
  date: { color: '#bbb', fontSize: 12 },
  favorite: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  favorited: { backgroundColor: colors.primary },
  favoriteText: { color: colors.primary, fontSize: 14 },
  favoritedText: { color: '#fff' },
});
