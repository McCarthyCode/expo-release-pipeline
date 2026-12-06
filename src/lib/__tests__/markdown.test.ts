import createDOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';
import { marked } from 'marked';

import { renderMarkdown } from '../markdown';

// DOMPurify needs a DOM; the browser provides one, here jsdom does.
const purify = createDOMPurify(new JSDOM('').window as unknown as Window & typeof globalThis);
const render = (source: string) => renderMarkdown(source, marked, purify);

describe('renderMarkdown', () => {
  it('renders markdown to HTML', () => {
    const html = render('# Title\n\nSome *emphasis* and a [link](https://example.com).');
    expect(html).toContain('<h1>Title</h1>');
    expect(html).toContain(
      '<p>Some <em>emphasis</em> and a <a href="https://example.com">link</a>.</p>',
    );
  });

  it('strips scripts, event handlers and javascript: links', () => {
    const html = render(
      'Hi <script>alert(1)</script><img src=x onerror="alert(2)"> [x](javascript:alert(3)) <iframe src="https://evil.test"></iframe>',
    );
    expect(html).not.toMatch(/<script|onerror|javascript:|<iframe/i);
    expect(html).toContain('<img src="x">');
  });
});
