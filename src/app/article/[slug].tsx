import { useLocalSearchParams } from 'expo-router';

import { ArticleScreen } from '@/screens/ArticleScreen';

/** `/article/:slug` */
export default function ArticleRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <ArticleScreen slug={slug} />;
}
