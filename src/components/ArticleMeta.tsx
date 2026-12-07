import { StyleSheet } from 'react-native';

import { formatDate } from '@/lib/format';
import type { Article } from '@/lib/types';

import { A, Box, Img, Txt } from './ui/primitives';
import { colors } from './ui/theme';

/** Author avatar, name and date, followed by the given buttons. */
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

const styles = StyleSheet.create({
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginVertical: 8 },
  avatar: { marginRight: 8 },
  info: { flexGrow: 1, marginRight: 4 },
  author: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  light: { color: '#fff' },
  date: { color: '#bbb', fontSize: 12 },
});
