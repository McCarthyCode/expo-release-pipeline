import { StyleSheet } from 'react-native';

import { useFavorite } from '@/lib/social';
import type { Article } from '@/lib/types';
import { useLocalCopy } from '@/lib/useLocalCopy';

import { ArticleMeta } from './ArticleMeta';
import { FavoriteButton } from './SocialButtons';
import { TagList } from './TagList';
import { A, Box, Txt } from './ui/primitives';
import { colors } from './ui/theme';
import { useSignInFirst } from './useSignInFirst';

export function ArticlePreview({ article: loaded }: { article: Article }) {
  const [article, setArticle] = useLocalCopy(loaded);
  const favorite = useFavorite(article, setArticle);
  const signInFirst = useSignInFirst();

  return (
    <Box className="article-preview" ns={styles.preview}>
      <ArticleMeta article={article}>
        <FavoriteButton
          article={article}
          busy={favorite.busy}
          onPress={signInFirst(favorite.toggle)}
        />
      </ArticleMeta>
      <A href={`/article/${encodeURIComponent(article.slug)}`} className="preview-link">
        <Txt tag="h1" ns={styles.title}>
          {article.title}
        </Txt>
        <Txt tag="p" ns={styles.description}>
          {article.description}
        </Txt>
        <Box ns={styles.footer}>
          <Txt ns={styles.more}>Read more...</Txt>
          <TagList tags={article.tagList} />
        </Box>
      </A>
    </Box>
  );
}

const styles = StyleSheet.create({
  preview: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingVertical: 16,
  },
  title: { fontSize: 22, fontWeight: '600', marginBottom: 4 },
  description: { color: colors.muted, fontSize: 15, marginBottom: 12 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  more: { color: '#bbb', fontSize: 13 },
});
