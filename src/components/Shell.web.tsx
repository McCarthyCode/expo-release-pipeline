import { Slot, useGlobalSearchParams } from 'expo-router';

import { hasParamPlaceholder, useHydrated } from '@/lib/hydration';

import { Footer } from './Footer';
import { Header } from './Header';

/**
 * Web: a plain document (navbar, page, footer) that scrolls as a whole.
 *
 * The page itself renders only in the browser, after hydration. The static
 * export renders each dynamic route once, as `/profile/[username]`; hydrating
 * that HTML for `/profile/jake` kept the placeholder in attributes (React
 * doesn't patch mismatched attributes), so links pointed to
 * `/profile/%5Busername%5D`, and a page could even load data for
 * "[username]". Every page loads its data in the browser anyway.
 */
export function Shell() {
  const hydrated = useHydrated();
  const params = useGlobalSearchParams();
  return (
    <>
      <Header />
      {hydrated && !hasParamPlaceholder(params) ? <Slot /> : null}
      <Footer />
    </>
  );
}
