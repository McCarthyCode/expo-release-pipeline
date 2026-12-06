const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * An ISO timestamp as "January 20, 2016", in UTC so static rendering and the
 * browser agree. Returns "" for a value that isn't a date.
 */
export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

/** The default avatar the RealWorld spec asks for (served from `public/`). */
export const DEFAULT_AVATAR = '/default-avatar.svg';

/**
 * An http(s) image URL from the API, or null for anything else (empty,
 * `javascript:`, `data:` and other schemes), so callers show the default
 * avatar instead.
 */
export function safeImageUrl(url: string | null | undefined): string | null {
  const trimmed = url?.trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) {
    return null;
  }
  return trimmed;
}
