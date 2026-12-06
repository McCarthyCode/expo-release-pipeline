/** Articles per page, as in the RealWorld reference frontends. */
export const PAGE_SIZE = 10;

/** Reads a `?page=N` value: a whole number from 1, else 1. */
export function parsePage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !/^\d+$/.test(raw)) {
    return 1;
  }
  const page = Number(raw);
  return page >= 1 ? page : 1;
}

export function pageCount(total: number, size = PAGE_SIZE): number {
  return total > 0 ? Math.ceil(total / size) : 0;
}

export function pageOffset(page: number, size = PAGE_SIZE): number {
  return (page - 1) * size;
}

/**
 * The href for page `page` of `path`, keeping the other query parameters.
 * Page 1 drops `page`: `/?feed=following&page=2`, `/tag/x?page=3`, `/`.
 */
export function pageHref(
  path: string,
  page: number,
  params: Record<string, string | undefined> = {},
): string {
  const query = Object.entries({ ...params, page: page > 1 ? String(page) : undefined })
    .filter((entry): entry is [string, string] => entry[1] !== undefined && entry[1] !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
  return query.length > 0 ? `${path}?${query.join('&')}` : path;
}
