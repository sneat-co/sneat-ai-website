import { isLocalApiBaseUrl, resolveApiBaseUrl, resolveDevUid, LOCAL_API_BASE_URL, PRODUCTION_API_BASE_URL } from './config';

describe('resolveApiBaseUrl', () => {
  it('defaults to production on a non-local hostname', () => {
    expect(resolveApiBaseUrl({ search: '', hostname: 'sneat.ai' })).toBe(PRODUCTION_API_BASE_URL);
  });
  it('defaults to local on localhost', () => {
    expect(resolveApiBaseUrl({ search: '', hostname: 'localhost' })).toBe(LOCAL_API_BASE_URL);
  });
  it('defaults to local on 127.0.0.1', () => {
    expect(resolveApiBaseUrl({ search: '', hostname: '127.0.0.1' })).toBe(LOCAL_API_BASE_URL);
  });
  it('honors a ?api= override, adding a trailing slash', () => {
    expect(resolveApiBaseUrl({ search: '?api=http://example.test/v0', hostname: 'sneat.ai' })).toBe('http://example.test/v0/');
  });
});

describe('isLocalApiBaseUrl', () => {
  it('is true for localhost and 127.0.0.1 URLs', () => {
    expect(isLocalApiBaseUrl('http://localhost:4310/v0/')).toBe(true);
    expect(isLocalApiBaseUrl('http://127.0.0.1:4310/v0/')).toBe(true);
  });
  it('is false for production', () => {
    expect(isLocalApiBaseUrl(PRODUCTION_API_BASE_URL)).toBe(false);
  });
});

describe('resolveDevUid', () => {
  it('reads ?dev-uid=', () => {
    expect(resolveDevUid({ search: '?dev-uid=u1' })).toBe('u1');
  });
  it('is null when absent', () => {
    expect(resolveDevUid({ search: '' })).toBeNull();
  });
});
