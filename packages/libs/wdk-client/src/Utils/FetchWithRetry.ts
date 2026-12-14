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

/**
 * Execute a fetch request, with retry logic. `maxRetry` specifies the maximum number of times to retry the request.
 * When this maximum is reached, any thrown errors are propagated to the caller.
 * There is a delay between tries in an attempt to allow external conditions to settle.
 */
export async function fetchWithRetry(
  maxRetry: number,
  input: RequestInfo,
  init?: RequestInit
): Promise<Response> {
  for (let i = 0; i < maxRetry; i++) {
    try {
      return await fetch(input, appendRetryHeader(i, init));
    } catch {
      // Add a delay in case the user's network is in a temporary bad state.
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  return fetch(input, appendRetryHeader(maxRetry, init));
}

function appendRetryHeader(retryNum: number, init?: RequestInit): RequestInit {
  const headers = new Headers(init?.headers ?? ({} as HeadersInit));
  headers.append('x-client-retry-count', retryNum.toString());
  return { ...init, headers };
}
