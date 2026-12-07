import { StyleSheet } from 'react-native';

import { ArticleList } from '@/components/ArticleList';
import { ErrorList } from '@/components/ErrorList';
import { buttonStyles, FollowButton } from '@/components/SocialButtons';
import { A, Box, Button, Img, Page, Txt } from '@/components/ui/primitives';
import { colors } from '@/components/ui/theme';
import { useSignInFirst } from '@/components/useSignInFirst';
import { errorMessages } from '@/lib/api';
import { useAuth } from '@/lib/auth/AuthProvider';
import { useApiResource } from '@/lib/auth/useApiResource';
import { pageHref } from '@/lib/pagination';
import { isOwn, useFollow } from '@/lib/social';
import type { Profile } from '@/lib/types';
import { useLocalCopy } from '@/lib/useLocalCopy';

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

/** Avatar, name and bio, with Follow (others) or Edit Profile Settings (yourself). */
function ProfileInfo({ loaded }: { loaded: Profile }) {
  const { user } = useAuth();
  const signInFirst = useSignInFirst();
  const [profile, setProfile] = useLocalCopy(loaded);
  const follow = useFollow(profile, setProfile);

  return (
    <>
      <Img src={profile.image} className="user-img" size={100} ns={styles.avatar} />
      <Txt tag="h4" ns={styles.name}>
        {profile.username}
      </Txt>
      {/* Always there, empty for a null bio, so the page never shows "null". */}
      <Txt tag="p" ns={styles.bio}>
        {profile.bio ?? ''}
      </Txt>
      <ErrorList messages={follow.errors} />
      {isOwn(profile, user?.username) ? (
        <A
          href="/settings"
          className="btn btn-sm btn-outline-secondary action-btn"
          ns={[styles.action, buttonStyles.outlineSecondary]}>
          <Txt tag="i" className="ion-gear-a" />
          <Txt ns={buttonStyles.outlineSecondaryText}> Edit Profile Settings</Txt>
        </A>
      ) : (
        <FollowButton profile={profile} onPress={signInFirst(follow.toggle)} busy={follow.busy} />
      )}
    </>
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
  const {
    data: profile,
    error,
    loading,
    reload,
  } = useApiResource(`profile:${username}`, (api) => api.getProfile(username));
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
    info = <ProfileInfo loaded={profile} />;
  }

  return (
    <Page className="profile-page">
      {/* `.user-info` only once there is a user to show: the e2e suite expects
          exactly one of `.profile-page, .user-info` while loading or failing. */}
      <Box className={profile ? 'user-info' : 'user-info-status'} ns={styles.userInfo}>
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
              load={(api, query) =>
                // The filter goes first in the query string, as the RealWorld
                // e2e suite's mocks match `/articles?author=<name>*`.
                api.listArticles(
                  tab === 'favorites'
                    ? { favorited: username, ...query }
                    : { author: username, ...query },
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
  bio: { color: '#aaa', textAlign: 'center', marginTop: 6, marginBottom: 10 },
  action: { marginTop: 4 },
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
