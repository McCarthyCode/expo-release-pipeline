import { StyleSheet } from 'react-native';

import { ArticleMeta, FavoriteCount } from '@/components/ArticleMeta';
import { ErrorList } from '@/components/ErrorList';
import { Markdown } from '@/components/Markdown';
import { TagList } from '@/components/TagList';
import { A, Box, Button, Img, Page, Txt } from '@/components/ui/primitives';
import { colors } from '@/components/ui/theme';
import { errorMessages } from '@/lib/api';
import { useAuth } from '@/lib/auth/AuthProvider';
import { formatDate } from '@/lib/format';
import type { Comment } from '@/lib/types';
import { useResource } from '@/lib/useResource';

function CommentCard({ comment }: { comment: Comment }) {
  const profileHref = `/profile/${encodeURIComponent(comment.author.username)}`;
  return (
    <Box className="card" ns={styles.card}>
      <Box className="card-block" ns={styles.cardBlock}>
        <Txt tag="p" className="card-text">
          {comment.body}
        </Txt>
      </Box>
      <Box className="card-footer" ns={styles.cardFooter}>
        <A href={profileHref} className="comment-author" ns={styles.commentAvatar}>
          <Img src={comment.author.image} className="comment-author-img" size={20} />
        </A>
        <Txt> </Txt>
        <A href={profileHref} className="comment-author" ns={styles.commentAuthor}>
          {comment.author.username}
        </A>
        <Txt className="date-posted" ns={styles.datePosted}>
          {' '}
          {formatDate(comment.createdAt)}
        </Txt>
      </Box>
    </Box>
  );
}

function Comments({ slug }: { slug: string }) {
  const { api, status } = useAuth();
  const { data, error, loading, reload } = useResource(`comments:${slug}`, () =>
    api.getComments(slug),
  );

  return (
    <Box className="row">
      <Box className="col-xs-12 col-md-8 offset-md-2">
        {status === 'unauthenticated' ? (
          <Txt tag="p" ns={styles.signInPrompt}>
            <A href="/login">Sign in</A> or <A href="/register">sign up</A> to add comments on this
            article.
          </Txt>
        ) : null}
        {loading ? <Txt ns={styles.muted}>Loading comments...</Txt> : null}
        {!loading && (error !== undefined || !data) ? (
          <>
            <ErrorList messages={errorMessages(error)} />
            <Button className="btn btn-sm btn-outline-primary" onPress={reload}>
              Try again
            </Button>
          </>
        ) : null}
        {data?.map((comment) => (
          <CommentCard key={comment.id} comment={comment} />
        ))}
      </Box>
    </Box>
  );
}

/** An article with its rendered markdown body and its comments (read-only). */
export function ArticleScreen({ slug }: { slug: string }) {
  const { api } = useAuth();
  const {
    data: article,
    error,
    loading,
    reload,
  } = useResource(`article:${slug}`, () => api.getArticle(slug));

  if (loading || !article) {
    return (
      <Page className="article-page">
        <Box className="container page" ns={styles.page}>
          {loading ? (
            <Txt ns={styles.muted}>Loading article...</Txt>
          ) : (
            <>
              <ErrorList messages={errorMessages(error)} />
              <Button className="btn btn-sm btn-outline-primary" onPress={reload}>
                Try again
              </Button>
            </>
          )}
        </Box>
      </Page>
    );
  }

  return (
    <Page className="article-page">
      <Box className="banner" ns={styles.banner}>
        <Box className="container">
          <Txt tag="h1" ns={styles.title}>
            {article.title}
          </Txt>
          <ArticleMeta article={article} light>
            <FavoriteCount article={article} label="Favorite Article" />
          </ArticleMeta>
        </Box>
      </Box>
      <Box className="container page" ns={styles.page}>
        <Box className="row article-content">
          <Box className="col-md-12">
            <Markdown value={article.body ?? ''} />
            <TagList tags={article.tagList} />
          </Box>
        </Box>
        <Box tag="hr" />
        <Box className="article-actions">
          <ArticleMeta article={article}>
            <FavoriteCount article={article} label="Favorite Article" />
          </ArticleMeta>
        </Box>
        <Comments slug={slug} />
      </Box>
    </Page>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: colors.bannerDark, padding: 16 },
  title: { color: '#fff', fontSize: 30, fontWeight: '600', marginBottom: 8 },
  page: { padding: 16 },
  muted: { color: colors.muted, marginVertical: 8 },
  signInPrompt: { marginVertical: 12 },
  card: { borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 4, marginBottom: 12 },
  cardBlock: { padding: 16 },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  commentAvatar: { marginRight: 6 },
  commentAuthor: { color: colors.primary, fontSize: 13 },
  datePosted: { color: '#bbb', fontSize: 12, marginLeft: 6 },
});
