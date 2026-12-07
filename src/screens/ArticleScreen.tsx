import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { ArticleMeta } from '@/components/ArticleMeta';
import { ErrorList } from '@/components/ErrorList';
import { Markdown } from '@/components/Markdown';
import { buttonStyles, FavoriteButton, FollowButton } from '@/components/SocialButtons';
import { TagList } from '@/components/TagList';
import { A, Box, Button, Field, Form, Icon, Img, Page, Txt } from '@/components/ui/primitives';
import { colors } from '@/components/ui/theme';
import { useSignInFirst } from '@/components/useSignInFirst';
import { errorMessages } from '@/lib/api';
import { useAuth } from '@/lib/auth/AuthProvider';
import { useApiResource } from '@/lib/auth/useApiResource';
import { useCommentList } from '@/lib/comments';
import { confirmAction } from '@/lib/confirm';
import { formatDate } from '@/lib/format';
import { isOwn, useFavorite, useFollow, type Updater } from '@/lib/social';
import type { Article, Comment, Profile } from '@/lib/types';
import { useAction } from '@/lib/useAction';
import { useLocalCopy } from '@/lib/useLocalCopy';

function CommentCard({
  comment,
  onDelete,
  busy,
}: {
  comment: Comment;
  /** Set for the signed-in user's own comments. */
  onDelete?: () => void;
  busy?: boolean;
}) {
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
        {onDelete ? (
          <Box tag="span" className="mod-options" ns={styles.modOptions}>
            <Icon
              className="ion-trash-a"
              label="Delete comment"
              glyph="Delete"
              onPress={busy ? undefined : onDelete}
            />
          </Box>
        ) : null}
      </Box>
    </Box>
  );
}

function CommentForm({ slug, onPosted }: { slug: string; onPosted: (comment: Comment) => void }) {
  const { api, user } = useAuth();
  const [body, setBody] = useState('');
  const post = useAction();

  const submit = () =>
    post.run(async () => {
      const comment = await api.addComment(slug, body);
      setBody('');
      onPosted(comment);
    });

  return (
    <>
      <ErrorList messages={post.errors} />
      <Form className="card comment-form" onSubmit={submit} ns={styles.card}>
        <Box className="card-block" ns={styles.cardBlock}>
          <Field
            bare
            large={false}
            rows={3}
            placeholder="Write a comment..."
            value={body}
            onChangeText={setBody}
            disabled={post.busy}
            sentences
          />
        </Box>
        <Box className="card-footer" ns={[styles.cardFooter, styles.formFooter]}>
          <Img src={user?.image} className="comment-author-img" size={24} />
          <Button
            type="submit"
            className="btn btn-sm btn-primary"
            onPress={submit}
            disabled={post.busy}>
            Post Comment
          </Button>
        </Box>
      </Form>
    </>
  );
}

function Comments({ slug }: { slug: string }) {
  const { api, status, user } = useAuth();
  const { data, error, loading, reload } = useApiResource(`comments:${slug}`, (api) =>
    api.getComments(slug),
  );
  const { comments, add, remove: forget } = useCommentList(data);
  const remove = useAction();
  const [deleting, setDeleting] = useState<number | null>(null);

  const deleteComment = (id: number) => {
    // One delete at a time: a click on another trash icon meanwhile is ignored,
    // and leaves the busy state of the one in flight alone.
    if (remove.busy) {
      return;
    }
    setDeleting(id);
    void remove
      .run(async () => {
        await api.deleteComment(slug, id);
        forget(id);
      })
      .finally(() => setDeleting(null));
  };

  return (
    <Box className="row">
      <Box className="col-xs-12 col-md-8 offset-md-2">
        {status === 'authenticated' && user ? <CommentForm slug={slug} onPosted={add} /> : null}
        {status === 'unauthenticated' ? (
          <Txt tag="p" ns={styles.signInPrompt}>
            <A href="/login">Sign in</A> or <A href="/register">sign up</A> to add comments on this
            article.
          </Txt>
        ) : null}
        <ErrorList messages={remove.errors} />
        {loading ? <Txt ns={styles.muted}>Loading comments...</Txt> : null}
        {!loading && (error !== undefined || !data) ? (
          <>
            <ErrorList messages={errorMessages(error)} />
            <Button className="btn btn-sm btn-outline-primary" onPress={reload}>
              Try again
            </Button>
          </>
        ) : null}
        {comments?.map((comment) => (
          <CommentCard
            key={comment.id}
            comment={comment}
            busy={deleting === comment.id}
            onDelete={
              isOwn(comment.author, user?.username) ? () => deleteComment(comment.id) : undefined
            }
          />
        ))}
      </Box>
    </Box>
  );
}

/**
 * The buttons beside the author: Edit and Delete for the author, Follow and
 * Favorite for everyone else. Shown twice on the page, sharing one state.
 */
function ArticleActions({
  article,
  own,
  favoriteBusy,
  followBusy,
  deleting,
  onFavorite,
  onFollow,
  onDelete,
}: {
  article: Article;
  own: boolean;
  favoriteBusy: boolean;
  followBusy: boolean;
  deleting: boolean;
  onFavorite: () => void;
  onFollow: () => void;
  onDelete: () => void;
}) {
  if (own) {
    return (
      <>
        <A
          href={`/editor/${encodeURIComponent(article.slug)}`}
          className="btn btn-sm btn-outline-secondary"
          ns={[styles.action, buttonStyles.outlineSecondary]}>
          <Txt tag="i" className="ion-edit" />
          <Txt ns={buttonStyles.outlineSecondaryText}> Edit Article</Txt>
        </A>
        <Txt> </Txt>
        <Button
          className="btn btn-sm btn-outline-danger"
          onPress={onDelete}
          disabled={deleting}
          ns={[styles.action, buttonStyles.outlineDanger]}
          textNs={buttonStyles.outlineDangerText}>
          <Txt tag="i" className="ion-trash-a" />
          {' Delete Article'}
        </Button>
      </>
    );
  }
  return (
    <>
      <FollowButton profile={article.author} onPress={onFollow} busy={followBusy} />
      <Txt> </Txt>
      <FavoriteButton article={article} onPress={onFavorite} busy={favoriteBusy} label />
    </>
  );
}

function LoadedArticle({ loaded }: { loaded: Article }) {
  const { api, user } = useAuth();
  const router = useRouter();
  const signInFirst = useSignInFirst();
  const [article, setArticle] = useLocalCopy(loaded);
  const setAuthor: Updater<Profile> = (update) =>
    setArticle((current) => ({ ...current, author: update(current.author) }));
  const favorite = useFavorite(article, setArticle);
  const follow = useFollow(article.author, setAuthor);
  const remove = useAction();

  const deleteArticle = async () => {
    if (!(await confirmAction('Delete article', `Delete "${article.title}"?`, 'Delete'))) {
      return;
    }
    const deleted = await remove.run(() => api.deleteArticle(article.slug));
    if (deleted) {
      router.replace('/');
    }
  };

  const actions = (
    <ArticleActions
      article={article}
      own={isOwn(article.author, user?.username)}
      favoriteBusy={favorite.busy}
      followBusy={follow.busy}
      deleting={remove.busy}
      onFavorite={signInFirst(favorite.toggle)}
      onFollow={signInFirst(follow.toggle)}
      onDelete={() => void deleteArticle()}
    />
  );
  const errors = [...favorite.errors, ...follow.errors, ...remove.errors];

  return (
    <Page className="article-page">
      <Box className="banner" ns={styles.banner}>
        <Box className="container">
          <Txt tag="h1" ns={styles.title}>
            {article.title}
          </Txt>
          <ArticleMeta article={article} light>
            {actions}
          </ArticleMeta>
        </Box>
      </Box>
      <Box className="container page" ns={styles.page}>
        <ErrorList messages={errors} />
        <Box className="row article-content">
          <Box className="col-md-12">
            <Markdown value={article.body ?? ''} />
            <TagList tags={article.tagList} />
          </Box>
        </Box>
        <Box tag="hr" />
        <Box className="article-actions">
          <ArticleMeta article={article}>{actions}</ArticleMeta>
        </Box>
        <Comments key={article.slug} slug={article.slug} />
      </Box>
    </Page>
  );
}

/** An article with its rendered markdown body, its actions and its comments. */
export function ArticleScreen({ slug }: { slug: string }) {
  const {
    data: article,
    error,
    loading,
    reload,
  } = useApiResource(`article:${slug}`, (api) => api.getArticle(slug));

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

  return <LoadedArticle loaded={article} />;
}

const styles = StyleSheet.create({
  banner: { backgroundColor: colors.bannerDark, padding: 16 },
  title: { color: '#fff', fontSize: 30, fontWeight: '600', marginBottom: 8 },
  page: { padding: 16 },
  muted: { color: colors.muted, marginVertical: 8 },
  signInPrompt: { marginVertical: 12 },
  action: { marginLeft: 6 },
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
  formFooter: { justifyContent: 'space-between' },
  commentAvatar: { marginRight: 6 },
  commentAuthor: { color: colors.primary, fontSize: 13 },
  datePosted: { color: '#bbb', fontSize: 12, marginLeft: 6 },
  modOptions: { marginLeft: 'auto' },
});
