import { v4 as uuid } from 'uuid';

/*
 * Throttling: services reject excess requests with 429, or with 503 plus a
 * Retry-After header (guest/global limits). These tunables govern how the
 * client waits them out.
 */

/** Show the user a "server is busy" notice once a request has been throttled this long. */
export const THROTTLE_NOTICE_AFTER_MS = 30_000;
/** Give up once waiting would take the total time since the first rejection past this. */
export const THROTTLE_MAX_TOTAL_WAIT_MS = 120_000;
/** Give up after this many throttled retries. */
export const THROTTLE_MAX_RETRIES = 10;
/** Default backoff (used only when the server sends no usable Retry-After). */
export const DEFAULT_BACKOFF_BASE_MS = 1_000;
export const DEFAULT_BACKOFF_MAX_MS = 20_000;
/** Fractional jitter applied to the default backoff (±). */
export const DEFAULT_BACKOFF_JITTER = 0.25;

/**
 * Milliseconds to wait according to a Retry-After header value: integer
 * seconds, or an HTTP-date (relative to `nowMs`, floored at 0). Returns
 * `undefined` when the value is absent or unparseable.
 */
export function parseRetryAfter(
  value: string | null,
  nowMs: number
): number | undefined {
  if (value == null) return undefined;
  const trimmed = value.trim();
  if (trimmed === '') return undefined;
  if (/^\d+$/.test(trimmed)) return Number(trimmed) * 1000;
  // Reject other numeric-looking values (e.g. "-3"), which Date.parse may accept.
  if (/^[-+]?\d/.test(trimmed)) return undefined;
  const date = Date.parse(trimmed);
  if (isNaN(date)) return undefined;
  return Math.max(0, date - nowMs);
}

/** True if the response is a throttling rejection: 429, or 503 with Retry-After. */
export function isThrottledResponse(response: {
  status: number;
  headers: { get(name: string): string | null };
}): boolean {
  return (
    response.status === 429 ||
    (response.status === 503 && response.headers.get('Retry-After') != null)
  );
}

/** Exponential backoff with jitter, for throttled responses without Retry-After. */
export function defaultBackoffMs(
  retryIndex: number,
  random: () => number
): number {
  const base = Math.min(
    DEFAULT_BACKOFF_BASE_MS * Math.pow(2, retryIndex),
    DEFAULT_BACKOFF_MAX_MS
  );
  return base * (1 + DEFAULT_BACKOFF_JITTER * (2 * random() - 1));
}

/** A request was throttled and will be retried after `waitMs`. */
export interface ThrottledEvent {
  /** Identifies one logical request across its attempts. */
  id: string;
  url: string;
  /** 1-based count of throttled responses for this request. */
  attempt: number;
  waitMs: number;
  firstThrottledAt: number;
}

/** A request that was throttled at least once has finished. */
export interface SettledEvent {
  id: string;
  outcome: 'resolved' | 'failed';
}

const throttledListeners = new Set<(event: ThrottledEvent) => void>();
const settledListeners = new Set<(event: SettledEvent) => void>();

/**
 * Throttle notifications from the fetch layer, for UI feedback. Requests that
 * are never throttled emit nothing. Each `on…` returns an unsubscribe function.
 */
export const throttleEvents = {
  onThrottled(callback: (event: ThrottledEvent) => void): () => void {
    throttledListeners.add(callback);
    return () => {
      throttledListeners.delete(callback);
    };
  },
  onSettled(callback: (event: SettledEvent) => void): () => void {
    settledListeners.add(callback);
    return () => {
      settledListeners.delete(callback);
    };
  },
};

function emitThrottled(event: ThrottledEvent) {
  throttledListeners.forEach((listener) => listener(event));
}

function emitSettled(event: SettledEvent) {
  settledListeners.forEach((listener) => listener(event));
}

/** Injectable dependencies, so tests can control time and the network. */
export interface FetchWithRetryDeps {
  fetch: (input: RequestInfo, init?: RequestInit) => Promise<Response>;
  sleep: (ms: number, signal?: AbortSignal | null) => Promise<void>;
  now: () => number;
  random: () => number;
  newId: () => string;
}

const defaultDeps: FetchWithRetryDeps = {
  fetch: (input, init) => window.fetch(input, init),
  sleep: (ms, signal) => defaultSleep(ms, signal),
  now: () => Date.now(),
  random: () => Math.random(),
  newId: () => uuid(),
};

/**
 * Execute a fetch request, retrying two independent kinds of failure:
 *
 * - **Network failures** (`fetch` itself throws): retried up to `maxRetry`
 *   times, 250ms apart, to ride out a momentary network blip. Once `maxRetry`
 *   is exhausted the error is thrown to the caller.
 * - **Throttling** (a 429, or a 503 with `Retry-After`; see
 *   `isThrottledResponse`): not governed by `maxRetry`. Each retry waits as the
 *   server's `Retry-After` directs, or `defaultBackoffMs` when it is absent,
 *   and stops after `THROTTLE_MAX_RETRIES` retries or once the next wait would
 *   take the total past `THROTTLE_MAX_TOTAL_WAIT_MS`. On giving up, the last
 *   throttled `Response` is returned (never thrown), so the caller handles it
 *   like any other non-ok response.
 *
 * Throttling is reported on `throttleEvents` for UI feedback. Aborting
 * `init.signal` cancels any wait. Every attempt carries an
 * `x-client-retry-count` header counting all prior attempts of both kinds.
 * `deps` exists for tests; production callers omit it.
 */
export async function fetchWithRetry(
  maxRetry: number,
  input: RequestInfo,
  init?: RequestInit,
  deps?: Partial<FetchWithRetryDeps>
): Promise<Response> {
  const { fetch, sleep, now, random, newId } = { ...defaultDeps, ...deps };
  const signal = init?.signal;
  const url = typeof input === 'string' ? input : input.url;
  let attempts = 0;
  let networkRetries = 0;
  let throttledRetries = 0;
  // Set once the request is first throttled; identifies it in throttle events.
  let throttled: { id: string; firstThrottledAt: number } | undefined;

  const settle = (outcome: SettledEvent['outcome']) => {
    if (throttled) emitSettled({ id: throttled.id, outcome });
  };

  try {
    while (true) {
      let response: Response;
      try {
        response = await fetch(input, appendRetryHeader(attempts++, init));
      } catch (error) {
        if (networkRetries >= maxRetry) throw error;
        networkRetries++;
        // Add a delay in case the user's network is in a temporary bad state.
        await sleep(250, signal);
        continue;
      }

      if (!isThrottledResponse(response)) {
        settle('resolved');
        return response;
      }

      const currentTime = now();
      if (throttled == null) {
        throttled = { id: newId(), firstThrottledAt: currentTime };
      }
      const waitMs =
        parseRetryAfter(response.headers.get('Retry-After'), currentTime) ??
        defaultBackoffMs(throttledRetries, random);
      if (
        throttledRetries >= THROTTLE_MAX_RETRIES ||
        currentTime + waitMs - throttled.firstThrottledAt >
          THROTTLE_MAX_TOTAL_WAIT_MS
      ) {
        settle('failed');
        return response;
      }
      throttledRetries++;
      emitThrottled({
        id: throttled.id,
        url,
        attempt: throttledRetries,
        waitMs,
        firstThrottledAt: throttled.firstThrottledAt,
      });
      await sleep(waitMs, signal);
    }
  } catch (error) {
    settle('failed');
    throw error;
  }
}

/** Resolve after `ms`, or reject with an AbortError if `signal` aborts first. */
export function defaultSleep(
  ms: number,
  signal?: AbortSignal | null
): Promise<void> {
  return new Promise((resolve, reject) => {
    const abortError = () =>
      (signal as any)?.reason ??
      Object.assign(new Error('Aborted'), { name: 'AbortError' });
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function appendRetryHeader(retryNum: number, init?: RequestInit): RequestInit {
  const headers = new Headers(init?.headers ?? ({} as HeadersInit));
  headers.append('x-client-retry-count', retryNum.toString());
  return { ...init, headers };
}
