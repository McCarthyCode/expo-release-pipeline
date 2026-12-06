import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { errorMessages, type ApiClient } from '@/lib/api';
import { pageCount, pageOffset, PAGE_SIZE } from '@/lib/pagination';
import type { ArticleList as ArticleListData } from '@/lib/types';
import { useApiResource } from '@/lib/auth/useApiResource';

import { ArticlePreview } from './ArticlePreview';
import { ErrorList } from './ErrorList';
import { A, Box, Button, Txt } from './ui/primitives';
import { colors } from './ui/theme';

export interface ArticleListProps {
  /** Identifies the list (feed, tag, author...) without the page. */
  listKey: string;
  page: number;
  load: (api: ApiClient, query: { limit: number; offset: number }) => Promise<ArticleListData>;
  /** The href of a page of this list. */
  pageHref: (page: number) => string;
  /** Shown when the list is empty, inside `.empty-feed-message`. */
  empty?: ReactNode;
  /** Wait (show loading) instead of loading, e.g. until auth is known. */
  enabled?: boolean;
}

/** A page of article previews with the pagination of the RealWorld templates. */
export function ArticleList({
  listKey,
  page,
  load,
  pageHref,
  empty,
  enabled = true,
}: ArticleListProps) {
  const { data, error, loading, reload } = useApiResource(
    `${listKey}#${page}`,
    (api) => load(api, { limit: PAGE_SIZE, offset: pageOffset(page) }),
    enabled,
  );

  if (loading) {
    return (
      <Box className="article-preview" ns={styles.status}>
        <Txt ns={styles.muted}>Loading articles...</Txt>
      </Box>
    );
  }
  if (error !== undefined || !data) {
    return (
      <Box className="article-preview" ns={styles.status}>
        <ErrorList messages={errorMessages(error)} />
        <Button className="btn btn-sm btn-outline-primary" onPress={reload}>
          Try again
        </Button>
      </Box>
    );
  }
  if (data.articles.length === 0) {
    return (
      <Box className="article-preview empty-feed-message" ns={styles.status}>
        {empty ?? <Txt ns={styles.muted}>No articles are here... yet.</Txt>}
      </Box>
    );
  }

  const pages = pageCount(data.articlesCount);
  return (
    <>
      {data.articles.map((article) => (
        <ArticlePreview key={article.slug} article={article} />
      ))}
      {pages > 1 ? (
        <Box tag="ul" className="pagination" ns={styles.pagination}>
          {Array.from({ length: pages }, (_, index) => index + 1).map((n) => (
            <Box
              tag="li"
              key={n}
              className={n === page ? 'page-item active' : 'page-item'}
              ns={[styles.pageItem, n === page && styles.activeItem]}>
              <A
                href={pageHref(n)}
                className="page-link"
                replace
                ns={[styles.pageLink, n === page && styles.activeLink]}>
                {String(n)}
              </A>
            </Box>
          ))}
        </Box>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  status: { paddingVertical: 24 },
  muted: { color: colors.muted },
  pagination: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 16 },
  pageItem: { borderWidth: 1, borderColor: colors.border, marginRight: -1, marginBottom: -1 },
  activeItem: { backgroundColor: colors.primary, borderColor: colors.primary },
  pageLink: { paddingHorizontal: 12, paddingVertical: 8, color: colors.primary },
  activeLink: { color: '#fff' },
});
