import {
  parseRetryAfter,
  isThrottledResponse,
  defaultBackoffMs,
  fetchWithRetry,
  throttleEvents,
  FetchWithRetryDeps,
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

// jsdom (jest 23) has no Headers; fetchWithRetry needs a minimal one.
class FakeHeaders {
  private m = new Map<string, string>();
  constructor(init?: any) {
    if (init instanceof FakeHeaders) init.forEach((v, k) => this.m.set(k, v));
    else if (init)
      Object.entries(init).forEach(([k, v]) =>
        this.m.set(k.toLowerCase(), String(v))
      );
  }
  append(k: string, v: string) {
    this.m.set(k.toLowerCase(), v);
  }
  set(k: string, v: string) {
    this.m.set(k.toLowerCase(), v);
  }
  get(k: string) {
    return this.m.get(k.toLowerCase()) ?? null;
  }
  forEach(cb: (v: string, k: string) => void) {
    this.m.forEach(cb);
  }
}

beforeAll(() => {
  (global as any).Headers = FakeHeaders;
});

const URL_ = 'http://example.org/service/a';
type Step = ReturnType<typeof res> | 'throw';

/** Scripted fetch (last step repeats), recording sleep, fake clock and events. */
function harness(script: Step[]) {
  let clock = 1_000_000;
  let calls = 0;
  const sleeps: number[] = [];
  const retryCounts: (string | null)[] = [];
  const events: any[] = [];
  const deps: Partial<FetchWithRetryDeps> = {
    fetch: async (_input, init) => {
      retryCounts.push(
        new FakeHeaders(init?.headers).get('x-client-retry-count')
      );
      const step = script[Math.min(calls++, script.length - 1)];
      if (step === 'throw') throw new TypeError('Failed to fetch');
      return step as unknown as Response;
    },
    sleep: async (ms) => {
      sleeps.push(ms);
      clock += ms;
    },
    now: () => clock,
    random: () => 0.5,
    newId: () => 'req-1',
  };
  const offs = [
    throttleEvents.onThrottled((e) => events.push({ type: 'throttled', ...e })),
    throttleEvents.onSettled((e) => events.push({ type: 'settled', ...e })),
  ];
  return {
    deps,
    sleeps,
    retryCounts,
    events,
    calls: () => calls,
    cleanup: () => offs.forEach((off) => off()),
  };
}

describe('fetchWithRetry throttling', () => {
  let h: ReturnType<typeof harness>;
  afterEach(() => h && h.cleanup());

  it('retries a 429 after Retry-After and resolves', async () => {
    h = harness([res(429, '2'), res(200)]);
    const r = await fetchWithRetry(1, URL_, {}, h.deps);
    expect(r.status).toBe(200);
    expect(h.sleeps).toEqual([2000]);
    expect(h.events).toEqual([
      {
        type: 'throttled',
        id: 'req-1',
        url: URL_,
        attempt: 1,
        waitMs: 2000,
        firstThrottledAt: 1_000_000,
      },
      { type: 'settled', id: 'req-1', outcome: 'resolved' },
    ]);
  });

  it('uses default backoff when Retry-After is missing', async () => {
    h = harness([res(429), res(429), res(429), res(200)]);
    const r = await fetchWithRetry(1, URL_, {}, h.deps);
    expect(r.status).toBe(200);
    expect(h.sleeps).toEqual([1000, 2000, 4000]);
  });

  it('retries a 503 that carries Retry-After', async () => {
    h = harness([res(503, '1'), res(200)]);
    const r = await fetchWithRetry(1, URL_, {}, h.deps);
    expect(r.status).toBe(200);
    expect(h.sleeps).toEqual([1000]);
  });

  it('does not retry a plain 503', async () => {
    h = harness([res(503), res(200)]);
    const r = await fetchWithRetry(1, URL_, {}, h.deps);
    expect(r.status).toBe(503);
    expect(h.calls()).toBe(1);
    expect(h.events).toEqual([]);
  });

  it('Retry-After 0 still terminates', async () => {
    h = harness([res(429, '0')]);
    const r = await fetchWithRetry(1, URL_, {}, h.deps);
    expect(r.status).toBe(429);
    expect(h.calls()).toBe(11);
    expect(h.events[h.events.length - 1]).toEqual({
      type: 'settled',
      id: 'req-1',
      outcome: 'failed',
    });
  });

  it('gives up without sleeping when Retry-After exceeds the budget', async () => {
    h = harness([res(429, '300'), res(200)]);
    const r = await fetchWithRetry(1, URL_, {}, h.deps);
    expect(r.status).toBe(429);
    expect(h.sleeps).toEqual([]);
    expect(h.events).toEqual([
      { type: 'settled', id: 'req-1', outcome: 'failed' },
    ]);
  });

  it('gives up at the 120s total budget', async () => {
    h = harness([res(429, '20')]);
    const r = await fetchWithRetry(1, URL_, {}, h.deps);
    expect(r.status).toBe(429);
    const total = h.sleeps.reduce((a, b) => a + b, 0);
    expect(total).toBeLessThanOrEqual(120_000);
    expect(h.sleeps).toEqual([20000, 20000, 20000, 20000, 20000, 20000]);
  });

  it('emits failed when a throttled request then hits a network error', async () => {
    h = harness([res(429, '1'), 'throw', 'throw']);
    await expect(fetchWithRetry(1, URL_, {}, h.deps)).rejects.toThrow(
      'Failed to fetch'
    );
    expect(h.events[h.events.length - 1]).toEqual({
      type: 'settled',
      id: 'req-1',
      outcome: 'failed',
    });
  });

  it('retry-count header increments across throttle and network retries', async () => {
    h = harness(['throw', res(429, '1'), res(200)]);
    const r = await fetchWithRetry(1, URL_, {}, h.deps);
    expect(r.status).toBe(200);
    expect(h.retryCounts).toEqual(['0', '1', '2']);
  });

  it('abort during a throttle wait rejects with AbortError', async () => {
    h = harness([res(429, '30')]);
    const controller = new AbortController();
    const { sleep, now, ...realTimeDeps } = h.deps; // use defaultSleep + Date.now
    setTimeout(() => controller.abort(), 10);
    const started = Date.now();
    let caught: any;
    try {
      await fetchWithRetry(
        1,
        URL_,
        { signal: controller.signal },
        realTimeDeps
      );
    } catch (e) {
      caught = e;
    }
    expect(caught && caught.name).toBe('AbortError');
    expect(Date.now() - started).toBeLessThan(5000);
    expect(h.events[h.events.length - 1]).toEqual({
      type: 'settled',
      id: 'req-1',
      outcome: 'failed',
    });
  });

  it('unsubscribe stops delivery', async () => {
    h = harness([res(429, '1'), res(200)]);
    h.cleanup();
    await fetchWithRetry(1, URL_, {}, h.deps);
    expect(h.events).toEqual([]);
  });

  it('a request never throttled emits nothing', async () => {
    h = harness([res(200)]);
    const r = await fetchWithRetry(1, URL_, {}, h.deps);
    expect(r.status).toBe(200);
    expect(h.events).toEqual([]);
  });
});
