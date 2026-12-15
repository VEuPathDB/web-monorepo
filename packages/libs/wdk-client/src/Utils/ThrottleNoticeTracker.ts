import { THROTTLE_NOTICE_AFTER_MS } from './FetchWithRetry';

/**
 * After a throttle wait ends, how long a request still counts as "being
 * retried": covers the round-trip of an immediate re-rejection, whose next
 * throttled event extends the wait.
 */
export const THROTTLE_NOTICE_GRACE_MS = 2_000;

interface Entry {
  firstThrottledAt: number;
  throttledUntil: number;
}

/**
 * Decides when to tell the user the server is busy: while any outstanding
 * request first throttled at least `noticeAfterMs` ago is still inside a
 * throttle wait. A request whose retry was accepted and is merely slow does
 * not count. Pure bookkeeping (the caller supplies the time), so it can be
 * tested without React or timers.
 */
export class ThrottleNoticeTracker {
  private readonly outstanding = new Map<string, Entry>();

  constructor(
    private readonly noticeAfterMs = THROTTLE_NOTICE_AFTER_MS,
    private readonly graceMs = THROTTLE_NOTICE_GRACE_MS
  ) {}

  /** A request was throttled; it waits until `throttledUntil` before retrying. */
  throttled(
    id: string,
    firstThrottledAt: number,
    throttledUntil: number
  ): void {
    const entry = this.outstanding.get(id);
    if (entry == null) {
      this.outstanding.set(id, { firstThrottledAt, throttledUntil });
    } else {
      entry.throttledUntil = Math.max(entry.throttledUntil, throttledUntil);
    }
  }

  settled(id: string): void {
    this.outstanding.delete(id);
  }

  hasOutstanding(): boolean {
    return this.outstanding.size > 0;
  }

  shouldShow(now: number): boolean {
    return Array.from(this.outstanding.values()).some(
      (e) =>
        now - e.firstThrottledAt >= this.noticeAfterMs &&
        now <= e.throttledUntil + this.graceMs
    );
  }

  /**
   * Time until `shouldShow` may next change on its own (a request reaching
   * the notice threshold, or leaving its throttle wait); `undefined` if it
   * cannot change without a new event.
   */
  msUntilChange(now: number): number | undefined {
    let soonest: number | undefined;
    this.outstanding.forEach((e) => {
      const noticeAt = e.firstThrottledAt + this.noticeAfterMs;
      const waitEndsAt = e.throttledUntil + this.graceMs + 1;
      const at =
        now < noticeAt
          ? noticeAt <= e.throttledUntil + this.graceMs
            ? noticeAt
            : undefined
          : now < waitEndsAt
          ? waitEndsAt
          : undefined;
      if (at != null && (soonest == null || at < soonest)) soonest = at;
    });
    return soonest == null ? undefined : soonest - now;
  }
}
