import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { ErrorList } from '@/components/ErrorList';
import { Box, Button, Field, Form, Icon, Page, Txt } from '@/components/ui/primitives';
import { colors } from '@/components/ui/theme';
import { errorMessages } from '@/lib/api';
import { useAuth } from '@/lib/auth/AuthProvider';
import { useApiResource } from '@/lib/auth/useApiResource';
import {
  addTag,
  articleInput,
  EMPTY_FORM,
  formFromArticle,
  removeTag,
  type EditorForm,
} from '@/lib/editor';
import { isOwn } from '@/lib/social';
import { useAction } from '@/lib/useAction';

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <Page className="editor-page">
      <Box className="container page" ns={styles.page}>
        <Box className="row">
          <Box className="col-md-10 offset-md-1 col-xs-12">{children}</Box>
        </Box>
      </Box>
    </Page>
  );
}

function ArticleForm({ slug, initial }: { slug?: string; initial: EditorForm }) {
  const { api } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const publish = useAction();
  const set = (field: keyof Omit<EditorForm, 'tagList'>) => (value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const submit = () =>
    publish.run(async () => {
      const input = articleInput(form);
      const saved = slug ? await api.updateArticle(slug, input) : await api.createArticle(input);
      router.replace(`/article/${encodeURIComponent(saved.slug)}`);
    });

  return (
    <>
      <ErrorList messages={publish.errors} />
      <Form onSubmit={submit}>
        <Field
          name="title"
          placeholder="Article Title"
          value={form.title}
          onChangeText={set('title')}
          disabled={publish.busy}
          autoComplete="off"
          sentences
        />
        <Field
          name="description"
          large={false}
          placeholder="What's this article about?"
          value={form.description}
          onChangeText={set('description')}
          disabled={publish.busy}
          autoComplete="off"
          sentences
        />
        <Field
          name="body"
          large={false}
          rows={8}
          placeholder="Write your article (in markdown)"
          value={form.body}
          onChangeText={set('body')}
          disabled={publish.busy}
          sentences
        />
        <Field
          name="tags"
          large={false}
          placeholder="Enter tags"
          value={form.tagInput}
          onChangeText={set('tagInput')}
          onSubmitEditing={() =>
            setForm((current) => ({
              ...current,
              tagList: addTag(current.tagList, current.tagInput),
              tagInput: '',
            }))
          }
          disabled={publish.busy}
          autoComplete="off"
        />
        <Box className="tag-list" ns={styles.tags}>
          {form.tagList.map((tag) => (
            <Box key={tag} tag="span" className="tag-default tag-pill" ns={styles.tag}>
              <Icon
                className="ion-close-round"
                label={`Remove tag ${tag}`}
                glyph="×"
                ns={styles.tagText}
                onPress={() =>
                  setForm((current) => ({ ...current, tagList: removeTag(current.tagList, tag) }))
                }
              />
              <Txt ns={styles.tagText}> {tag}</Txt>
            </Box>
          ))}
        </Box>
        <Button
          className="btn btn-lg pull-xs-right btn-primary"
          onPress={() => void submit()}
          disabled={publish.busy}>
          Publish Article
        </Button>
      </Form>
    </>
  );
}

/** Edits an article the signed-in user wrote. */
function EditArticle({ slug }: { slug: string }) {
  const { user } = useAuth();
  const { data, error, loading, reload } = useApiResource(`editor:${slug}`, (api) =>
    api.getArticle(slug),
  );

  if (loading) {
    return <Txt ns={styles.muted}>Loading article...</Txt>;
  }
  if (error !== undefined || !data) {
    return (
      <>
        <ErrorList messages={errorMessages(error)} />
        <Button className="btn btn-sm btn-outline-primary" onPress={reload}>
          Try again
        </Button>
      </>
    );
  }
  if (!isOwn(data.author, user?.username)) {
    return <ErrorList messages={['You can only edit your own articles.']} />;
  }
  return <ArticleForm key={data.slug} slug={data.slug} initial={formFromArticle(data)} />;
}

/** `/editor` (new article) and `/editor/:slug` (edit). Signed out, it goes to sign-in. */
export function EditorScreen({ slug }: { slug?: string }) {
  const { status } = useAuth();

  if (status === 'unauthenticated') {
    return <Redirect href="/login" />;
  }
  let content: React.ReactNode;
  if (status === 'loading') {
    content = <Txt ns={styles.muted}>Loading...</Txt>;
  } else if (status === 'unavailable') {
    content = (
      <ErrorList messages={["Can't reach the server to check your account. Try again soon."]} />
    );
  } else if (slug) {
    content = <EditArticle slug={slug} />;
  } else {
    content = <ArticleForm initial={EMPTY_FORM} />;
  }
  return <Frame>{content}</Frame>;
}

const styles = StyleSheet.create({
  page: { padding: 16 },
  muted: { color: colors.muted },
  tags: { flexDirection: 'row', flexWrap: 'wrap', marginTop: -6, marginBottom: 14 },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#818a91',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginRight: 4,
    marginBottom: 4,
  },
  tagText: { color: '#fff', fontSize: 13 },
});
