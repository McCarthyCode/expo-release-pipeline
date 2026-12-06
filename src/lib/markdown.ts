/** The parts of marked and DOMPurify that renderMarkdown uses. */
export interface MarkdownParser {
  parse(src: string, options: { async: false; gfm: boolean }): string;
}

export interface HtmlSanitizer {
  sanitize(html: string, config: { USE_PROFILES: { html: true } }): string;
}

/**
 * Renders an article body to sanitized HTML: marked parses it (GitHub
 * flavour), then DOMPurify drops scripts, event handlers and `javascript:`
 * URLs, since bodies are written by any user.
 */
export function renderMarkdown(
  source: string,
  parser: MarkdownParser,
  sanitizer: HtmlSanitizer,
): string {
  const html = parser.parse(source, { async: false, gfm: true });
  return sanitizer.sanitize(html, { USE_PROFILES: { html: true } });
}
