import { usePathname } from 'expo-router';
import { StyleSheet } from 'react-native';

import { useAuth } from '@/lib/auth/AuthProvider';

import { A, Box, Button, Img, Txt } from './ui/primitives';
import { colors } from './ui/theme';

function NavItem({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Box tag="li" className="nav-item" ns={styles.item}>
      <A
        href={href}
        className={active ? 'nav-link active' : 'nav-link'}
        ns={[styles.link, active && styles.active]}>
        {children}
      </A>
    </Box>
  );
}

/** The navbar of the RealWorld templates, for each auth state. */
export function Header() {
  const { status, user, retry } = useAuth();
  const pathname = usePathname();
  const profileHref = user ? `/profile/${encodeURIComponent(user.username)}` : '';

  return (
    <Box tag="nav" className="navbar navbar-light" ns={styles.navbar}>
      <Box className="container" ns={styles.container}>
        <A href="/" className="navbar-brand" ns={styles.brand}>
          conduit
        </A>
        <Box tag="ul" className="nav navbar-nav pull-xs-right" ns={styles.items}>
          <NavItem href="/" active={pathname === '/'}>
            Home
          </NavItem>
          {status === 'authenticated' && user ? (
            <>
              <NavItem href="/editor" active={pathname === '/editor'}>
                <Txt tag="i" className="ion-compose" />
                <Txt ns={[styles.link, pathname === '/editor' && styles.active]}>
                  {'\u00a0New Article'}
                </Txt>
              </NavItem>
              <NavItem href="/settings" active={pathname === '/settings'}>
                <Txt tag="i" className="ion-gear-a" />
                <Txt ns={[styles.link, pathname === '/settings' && styles.active]}>
                  {'\u00a0Settings'}
                </Txt>
              </NavItem>
              <Box tag="li" className="nav-item" ns={styles.item}>
                <A
                  href={profileHref}
                  className={pathname === profileHref ? 'nav-link active' : 'nav-link'}
                  ns={styles.profileLink}>
                  <Img src={user.image} className="user-pic" size={24} />
                  <Txt ns={[styles.link, pathname === profileHref && styles.active]}>
                    {' '}
                    {user.username}
                  </Txt>
                </A>
              </Box>
            </>
          ) : null}
          {status === 'unavailable' ? (
            <Box tag="li" className="nav-item" ns={styles.item}>
              <Button
                type="button"
                className="nav-link btn btn-link"
                ns={styles.retry}
                textNs={styles.link}
                onPress={retry}>
                Connecting… (retry)
              </Button>
            </Box>
          ) : null}
          {status === 'unauthenticated' ? (
            <>
              <NavItem href="/login" active={pathname === '/login'}>
                Sign in
              </NavItem>
              <NavItem href="/register" active={pathname === '/register'}>
                Sign up
              </NavItem>
            </>
          ) : null}
        </Box>
      </Box>
    </Box>
  );
}

const styles = StyleSheet.create({
  navbar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  brand: { color: colors.primary, fontSize: 24, fontWeight: '700' },
  items: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  item: { marginLeft: 14 },
  link: { color: 'rgba(0,0,0,0.4)', fontSize: 15 },
  active: { color: 'rgba(0,0,0,0.8)' },
  profileLink: { flexDirection: 'row', alignItems: 'center' },
  retry: { backgroundColor: 'transparent', paddingHorizontal: 0, paddingVertical: 0 },
});
