import { useLocalSearchParams } from 'expo-router';

import { parsePage } from '@/lib/pagination';
import { HomeScreen } from '@/screens/HomeScreen';

/** `/tag/:tag`: the home page filtered by a tag, with `?page=N`. */
export default function TagRoute() {
  const { tag, page } = useLocalSearchParams<{ tag: string; page?: string }>();
  return <HomeScreen feed={{ kind: 'tag', tag }} page={parsePage(page)} />;
}
