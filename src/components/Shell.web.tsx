import { Slot } from 'expo-router';

import { Footer } from './Footer';
import { Header } from './Header';

/** Web: a plain document (navbar, page, footer) that scrolls as a whole. */
export function Shell() {
  return (
    <>
      <Header />
      <Slot />
      <Footer />
    </>
  );
}
