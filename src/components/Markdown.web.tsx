import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { useMemo } from 'react';

import { renderMarkdown } from '@/lib/markdown';

/**
 * Web: markdown becomes real HTML (so the theme's `.article-content p` styles
 * apply), parsed by marked and sanitized by DOMPurify before it is inserted.
 */
export function Markdown({ value }: { value: string }) {
  const html = useMemo(
    () => (typeof window === 'undefined' ? '' : renderMarkdown(value, marked, DOMPurify)),
    [value],
  );
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
