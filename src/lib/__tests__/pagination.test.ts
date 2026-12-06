import { pageCount, pageHref, pageOffset, parsePage, PAGE_SIZE } from '../pagination';

describe('pagination', () => {
  it('parses ?page=N, defaulting to 1', () => {
    expect(parsePage(undefined)).toBe(1);
    expect(parsePage('3')).toBe(3);
    expect(parsePage(['4', '5'])).toBe(4);
    for (const bad of ['', '0', '-2', '1.5', 'two', '2abc']) {
      expect(parsePage(bad)).toBe(1);
    }
  });

  it('counts pages and offsets', () => {
    expect(PAGE_SIZE).toBe(10);
    expect(pageCount(0)).toBe(0);
    expect(pageCount(10)).toBe(1);
    expect(pageCount(11)).toBe(2);
    expect(pageOffset(1)).toBe(0);
    expect(pageOffset(3)).toBe(20);
  });

  it('builds the hrefs the RealWorld e2e suite expects', () => {
    expect(pageHref('/', 1)).toBe('/');
    expect(pageHref('/', 2)).toBe('/?page=2');
    expect(pageHref('/', 2, { feed: 'following' })).toBe('/?feed=following&page=2');
    expect(pageHref('/', 1, { feed: 'following' })).toBe('/?feed=following');
    expect(pageHref('/tag/a%20b', 3)).toBe('/tag/a%20b?page=3');
  });
});
