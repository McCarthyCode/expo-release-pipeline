import { formatDate, safeImageUrl } from '../format';

describe('formatDate', () => {
  it('formats in UTC', () => {
    expect(formatDate('2016-02-18T03:22:56.637Z')).toBe('February 18, 2016');
    expect(formatDate('2024-12-31T23:59:59Z')).toBe('December 31, 2024');
  });

  it('returns "" for a value that is not a date', () => {
    expect(formatDate('soon')).toBe('');
  });
});

describe('safeImageUrl', () => {
  it('keeps http(s) URLs', () => {
    expect(safeImageUrl(' https://example.com/a.png ')).toBe('https://example.com/a.png');
    expect(safeImageUrl('http://example.com/a.png')).toBe('http://example.com/a.png');
  });

  it.each([
    null,
    undefined,
    '',
    '   ',
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    '/relative.png',
  ])('rejects %p so the default avatar shows', (value) => {
    expect(safeImageUrl(value)).toBeNull();
  });
});
