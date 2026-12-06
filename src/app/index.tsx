import { useLocalSearchParams } from 'expo-router';

import { parsePage } from '@/lib/pagination';
import { HomeScreen } from '@/screens/HomeScreen';

/** `/` (Global Feed) and `/?feed=following` (Your Feed), with `?page=N`. */
export default function HomeRoute() {
  const { feed, page } = useLocalSearchParams<{ feed?: string; page?: string }>();
  return (
    <HomeScreen
      feed={{ kind: feed === 'following' ? 'following' : 'global' }}
      page={parsePage(page)}
    />
  );
}
