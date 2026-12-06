import { DEFAULT_API_URL, resolveApiUrl } from '../config';

describe('resolveApiUrl', () => {
  it('falls back to the public RealWorld API when unset or blank', () => {
    expect(resolveApiUrl(undefined)).toBe(DEFAULT_API_URL);
    expect(resolveApiUrl('')).toBe(DEFAULT_API_URL);
    expect(resolveApiUrl('   ')).toBe(DEFAULT_API_URL);
  });

  it('uses the given URL, without trailing slashes', () => {
    expect(resolveApiUrl('http://localhost:8000/api')).toBe('http://localhost:8000/api');
    expect(resolveApiUrl(' https://example.com/api// ')).toBe('https://example.com/api');
  });

  it('rejects a value that is not an http(s) URL', () => {
    expect(() => resolveApiUrl('example.com/api')).toThrow(/must start with http/);
  });
});
