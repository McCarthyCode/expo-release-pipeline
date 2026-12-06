import { useLocalSearchParams } from 'expo-router';

import { parsePage } from '@/lib/pagination';
import { ProfileScreen } from '@/screens/ProfileScreen';

/** `/profile/:username`: the user's articles. */
export default function ProfileRoute() {
  const { username, page } = useLocalSearchParams<{ username: string; page?: string }>();
  return <ProfileScreen username={username} tab="articles" page={parsePage(page)} />;
}
