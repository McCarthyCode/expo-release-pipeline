import { Redirect } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ArticleList } from '@/components/ArticleList';
import { A, Box, Page, Txt } from '@/components/ui/primitives';
import { colors } from '@/components/ui/theme';
import { useAuth } from '@/lib/auth/AuthProvider';
import { pageHref } from '@/lib/pagination';
import { useResource } from '@/lib/useResource';

export type HomeFeed = { kind: 'global' } | { kind: 'following' } | { kind: 'tag'; tag: string };

function FeedTab({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Box tag="li" className="nav-item" ns={styles.tabItem}>
      <A
        href={href}
        replace
        className={active ? 'nav-link active' : 'nav-link'}
        ns={[styles.tab, active && styles.activeTab]}>
        {children}
      </A>
    </Box>
  );
}

function PopularTags() {
  const { api } = useAuth();
  const { data, error, loading } = useResource('tags', () => api.getTags());
  let content: React.ReactNode;
  if (loading) {
    content = <Txt ns={styles.muted}>Loading tags...</Txt>;
  } else if (error !== undefined || !data) {
    content = <Txt ns={styles.muted}>Tags are unavailable right now.</Txt>;
  } else if (data.length === 0) {
    content = <Txt ns={styles.muted}>No tags are here... yet.</Txt>;
  } else {
    content = (
      <Box className="tag-list" ns={styles.tagList}>
        {data.map((tag) => (
          <A
            key={tag}
            href={`/tag/${encodeURIComponent(tag)}`}
            className="tag-pill tag-default"
            ns={styles.tag}>
            {tag}
          </A>
        ))}
      </Box>
    );
  }
  return (
    <Box className="sidebar" ns={styles.sidebar}>
      <Txt tag="p" ns={styles.sidebarTitle}>
        Popular Tags
      </Txt>
      {content}
    </Box>
  );
}

/** Home: Your Feed (signed in), Global Feed and a tag's feed, with popular tags. */
export function HomeScreen({ feed, page }: { feed: HomeFeed; page: number }) {
  const { api, status } = useAuth();
  const signedIn = status === 'authenticated' || status === 'unavailable';

  if (feed.kind === 'following' && status === 'unauthenticated') {
    return <Redirect href="/login" />;
  }

  let list: React.ReactNode;
  if (feed.kind === 'following') {
    list = (
      <ArticleList
        listKey="following"
        page={page}
        enabled={signedIn}
        load={(query) => api.feed(query)}
        pageHref={(n) => pageHref('/', n, { feed: 'following' })}
        empty={
          <Txt ns={styles.muted}>
            Your feed is empty. Follow some authors to see their articles here, or browse the{' '}
            <A href="/" replace>
              Global Feed
            </A>
            .
          </Txt>
        }
      />
    );
  } else if (feed.kind === 'tag') {
    const path = `/tag/${encodeURIComponent(feed.tag)}`;
    list = (
      <ArticleList
        listKey={`tag:${feed.tag}`}
        page={page}
        load={(query) => api.listArticles({ ...query, tag: feed.tag })}
        pageHref={(n) => pageHref(path, n)}
      />
    );
  } else {
    list = (
      <ArticleList
        listKey="global"
        page={page}
        load={(query) => api.listArticles(query)}
        pageHref={(n) => pageHref('/', n)}
      />
    );
  }

  return (
    <Page className="home-page">
      <Box className="banner" ns={styles.banner}>
        <Box className="container">
          <Txt tag="h1" className="logo-font" ns={styles.logo}>
            conduit
          </Txt>
          <Txt tag="p" ns={styles.tagline}>
            A place to share your knowledge.
          </Txt>
        </Box>
      </Box>
      <Box className="container page" ns={styles.page}>
        {/* Natively the sidebar (second on the web) goes above the feed. */}
        <Box className="row" ns={styles.row}>
          <Box className="col-md-9">
            <Box className="feed-toggle" ns={styles.toggle}>
              <Box tag="ul" className="nav nav-pills outline-active" ns={styles.tabs}>
                {signedIn ? (
                  <FeedTab href="/?feed=following" active={feed.kind === 'following'}>
                    Your Feed
                  </FeedTab>
                ) : null}
                <FeedTab href="/" active={feed.kind === 'global'}>
                  Global Feed
                </FeedTab>
                {feed.kind === 'tag' ? (
                  <FeedTab href={`/tag/${encodeURIComponent(feed.tag)}`} active>
                    <Txt tag="i" className="ion-pound" />
                    {feed.tag}
                  </FeedTab>
                ) : null}
              </Box>
            </Box>
            {list}
          </Box>
          <Box className="col-md-3">
            <PopularTags />
          </Box>
        </Box>
      </Box>
    </Page>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: colors.primary, paddingVertical: 28, alignItems: 'center' },
  logo: { color: '#fff', fontSize: 44, fontWeight: '700', textAlign: 'center' },
  tagline: { color: '#fff', fontSize: 18, textAlign: 'center', marginTop: 4 },
  page: { padding: 16 },
  row: { flexDirection: 'column-reverse' },
  toggle: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    marginTop: 16,
  },
  tabs: { flexDirection: 'row', flexWrap: 'wrap' },
  tabItem: { marginRight: 4 },
  tab: { paddingHorizontal: 12, paddingVertical: 8, color: colors.muted },
  activeTab: { color: colors.primary, borderBottomWidth: 2, borderBottomColor: colors.primary },
  sidebar: { backgroundColor: colors.surface, borderRadius: 4, padding: 10 },
  sidebarTitle: { marginBottom: 6 },
  tagList: { flexDirection: 'row', flexWrap: 'wrap' },
  tag: {
    backgroundColor: '#818a91',
    color: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginRight: 4,
    marginBottom: 4,
    fontSize: 13,
  },
  muted: { color: colors.muted },
});
