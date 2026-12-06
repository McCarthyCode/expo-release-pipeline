import { StyleSheet } from 'react-native';

import { ArticleList } from '@/components/ArticleList';
import { ErrorList } from '@/components/ErrorList';
import { A, Box, Button, Img, Page, Txt } from '@/components/ui/primitives';
import { colors } from '@/components/ui/theme';
import { errorMessages } from '@/lib/api';
import { useAuth } from '@/lib/auth/AuthProvider';
import { pageHref } from '@/lib/pagination';
import { useResource } from '@/lib/useResource';

export type ProfileTab = 'articles' | 'favorites';

function Tab({ href, active, children }: { href: string; active: boolean; children: string }) {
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

/** A user's profile with their articles and the articles they favorited. */
export function ProfileScreen({
  username,
  tab,
  page,
}: {
  username: string;
  tab: ProfileTab;
  page: number;
}) {
  const { api } = useAuth();
  const {
    data: profile,
    error,
    loading,
    reload,
  } = useResource(`profile:${username}`, () => api.getProfile(username));
  const base = `/profile/${encodeURIComponent(username)}`;
  const tabPath = tab === 'favorites' ? `${base}/favorites` : base;

  let info: React.ReactNode;
  if (loading) {
    info = <Txt ns={styles.muted}>Loading profile...</Txt>;
  } else if (error !== undefined || !profile) {
    info = (
      <>
        <ErrorList messages={errorMessages(error)} />
        <Button className="btn btn-sm btn-outline-secondary" onPress={reload}>
          Try again
        </Button>
      </>
    );
  } else {
    info = (
      <>
        <Img src={profile.image} className="user-img" size={100} ns={styles.avatar} />
        <Txt tag="h4" ns={styles.name}>
          {profile.username}
        </Txt>
        {profile.bio ? (
          <Txt tag="p" ns={styles.bio}>
            {profile.bio}
          </Txt>
        ) : null}
      </>
    );
  }

  return (
    <Page className="profile-page">
      <Box className="user-info" ns={styles.userInfo}>
        <Box className="container">
          <Box className="row">
            <Box className="col-xs-12 col-md-10 offset-md-1" ns={styles.center}>
              {info}
            </Box>
          </Box>
        </Box>
      </Box>
      <Box className="container" ns={styles.page}>
        <Box className="row">
          <Box className="col-xs-12 col-md-10 offset-md-1">
            <Box className="articles-toggle" ns={styles.toggle}>
              <Box tag="ul" className="nav nav-pills outline-active" ns={styles.tabs}>
                <Tab href={base} active={tab === 'articles'}>
                  My Articles
                </Tab>
                <Tab href={`${base}/favorites`} active={tab === 'favorites'}>
                  Favorited Articles
                </Tab>
              </Box>
            </Box>
            <ArticleList
              listKey={`${tab}:${username}`}
              page={page}
              load={(query) =>
                api.listArticles(
                  tab === 'favorites'
                    ? { ...query, favorited: username }
                    : { ...query, author: username },
                )
              }
              pageHref={(n) => pageHref(tabPath, n)}
            />
          </Box>
        </Box>
      </Box>
    </Page>
  );
}

const styles = StyleSheet.create({
  userInfo: { backgroundColor: colors.surface, paddingVertical: 24, paddingHorizontal: 16 },
  center: { alignItems: 'center' },
  avatar: { marginBottom: 12 },
  name: { textAlign: 'center' },
  bio: { color: '#aaa', textAlign: 'center', marginTop: 6 },
  muted: { color: colors.muted },
  page: { padding: 16 },
  toggle: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    marginBottom: 4,
  },
  tabs: { flexDirection: 'row' },
  tabItem: { marginRight: 4 },
  tab: { paddingHorizontal: 12, paddingVertical: 8, color: colors.muted },
  activeTab: { color: colors.primary, borderBottomWidth: 2, borderBottomColor: colors.primary },
});
