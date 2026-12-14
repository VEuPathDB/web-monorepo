import {
  parseRetryAfter,
  isThrottledResponse,
  defaultBackoffMs,
} from '../FetchWithRetry';

const res = (status: number, retryAfter?: string) => ({
  status,
  headers: {
    get: (n: string) =>
      n.toLowerCase() === 'retry-after' ? retryAfter ?? null : null,
  },
});

describe('parseRetryAfter', () => {
  it('reads integer seconds', () => expect(parseRetryAfter('4', 0)).toBe(4000));
  it('reads zero', () => expect(parseRetryAfter('0', 0)).toBe(0));
  it('reads an HTTP-date relative to now', () => {
    const now = Date.parse('Mon, 14 Dec 2026 10:00:00 GMT');
    expect(parseRetryAfter('Mon, 14 Dec 2026 10:00:07 GMT', now)).toBe(7000);
  });
  it('floors a past HTTP-date at 0', () => {
    const now = Date.parse('Mon, 14 Dec 2026 10:00:00 GMT');
    expect(parseRetryAfter('Mon, 14 Dec 2026 09:59:00 GMT', now)).toBe(0);
  });
  it.each([[null], [''], ['soon'], ['-3']])('returns undefined for %p', (v) =>
    expect(parseRetryAfter(v as string | null, 0)).toBeUndefined()
  );
});

describe('isThrottledResponse', () => {
  it('429 without header', () =>
    expect(isThrottledResponse(res(429))).toBe(true));
  it('503 with Retry-After', () =>
    expect(isThrottledResponse(res(503, '2'))).toBe(true));
  it('503 without Retry-After', () =>
    expect(isThrottledResponse(res(503))).toBe(false));
  it.each([[200], [404], [500], [502]])('%i is not throttled', (s) =>
    expect(isThrottledResponse(res(s))).toBe(false)
  );
});

describe('defaultBackoffMs', () => {
  const mid = () => 0.5; // zero jitter
  it('doubles from 1s', () =>
    expect([0, 1, 2, 3, 4].map((i) => defaultBackoffMs(i, mid))).toEqual([
      1000, 2000, 4000, 8000, 16000,
    ]));
  it('caps at 20s', () => expect(defaultBackoffMs(5, mid)).toBe(20000));
  it('applies ±25% jitter', () => {
    expect(defaultBackoffMs(2, () => 0)).toBe(3000);
    expect(defaultBackoffMs(2, () => 1)).toBe(5000);
  });
});
