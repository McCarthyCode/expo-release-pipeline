import { useLocalSearchParams } from 'expo-router';

import { EditorScreen } from '@/screens/EditorScreen';

/** `/editor/:slug`: edit an article you wrote. */
export default function EditArticleRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <EditorScreen slug={slug} />;
}
