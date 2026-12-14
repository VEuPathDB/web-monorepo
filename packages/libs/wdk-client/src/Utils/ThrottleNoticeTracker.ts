import { THROTTLE_NOTICE_AFTER_MS } from './FetchWithRetry';

/**
 * Decides when to tell the user the server is busy: once any outstanding
 * throttled request has been waiting `noticeAfterMs`. Pure bookkeeping (the
 * caller supplies the time), so it can be tested without React or timers.
 */
export class ThrottleNoticeTracker {
  /** Outstanding throttled request ids → when each was first throttled. */
  private readonly outstanding = new Map<string, number>();

  constructor(private readonly noticeAfterMs = THROTTLE_NOTICE_AFTER_MS) {}

  throttled(id: string, firstThrottledAt: number): void {
    if (!this.outstanding.has(id)) this.outstanding.set(id, firstThrottledAt);
  }

  settled(id: string): void {
    this.outstanding.delete(id);
  }

  hasOutstanding(): boolean {
    return this.outstanding.size > 0;
  }

  shouldShow(now: number): boolean {
    return this.msUntilNotice(now) === 0;
  }

  /** Time until the notice is due: `undefined` if nothing is outstanding, 0 if due now. */
  msUntilNotice(now: number): number | undefined {
    if (this.outstanding.size === 0) return undefined;
    const earliest = Math.min(...Array.from(this.outstanding.values()));
    return Math.max(0, earliest + this.noticeAfterMs - now);
  }
}
