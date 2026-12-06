import { useLocalSearchParams } from 'expo-router';

import { parsePage } from '@/lib/pagination';
import { ProfileScreen } from '@/screens/ProfileScreen';

/** `/profile/:username/favorites`: the articles the user favorited. */
export default function ProfileFavoritesRoute() {
  const { username, page } = useLocalSearchParams<{ username: string; page?: string }>();
  return <ProfileScreen username={username} tab="favorites" page={parsePage(page)} />;
}
