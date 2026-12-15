import { ThrottleNoticeTracker } from '../ThrottleNoticeTracker';

// throttled(id, firstThrottledAt, throttledUntil): a request is "being
// retried" only while it is inside a throttle wait (plus a short grace for the
// rejection round-trip); after that its retry is just running.
const NOTICE = 30_000;
const GRACE = 2_000;

describe('ThrottleNoticeTracker', () => {
  it('defaults to a 30s notice threshold and 2s grace', () => {
    const t = new ThrottleNoticeTracker();
    t.throttled('a', 0, 60_000);
    expect(t.shouldShow(29_999)).toBe(false);
    expect(t.shouldShow(30_000)).toBe(true);
    expect(t.shouldShow(62_000)).toBe(true);
    expect(t.shouldShow(62_001)).toBe(false);
  });

  it('no notice before 30s', () => {
    const t = new ThrottleNoticeTracker(NOTICE, GRACE);
    t.throttled('a', 0, 40_000);
    expect(t.shouldShow(29_999)).toBe(false);
    expect(t.msUntilChange(10_000)).toBe(20_000);
  });

  it('notice at 30s while still in a throttle wait', () => {
    const t = new ThrottleNoticeTracker(NOTICE, GRACE);
    t.throttled('a', 0, 40_000);
    expect(t.shouldShow(30_000)).toBe(true);
  });

  it('throttled once, then long-running: no notice', () => {
    const t = new ThrottleNoticeTracker(NOTICE, GRACE);
    t.throttled('a', 0, 1_000); // waited 1s, retry accepted, query runs 70s
    expect(t.shouldShow(30_000)).toBe(false);
    expect(t.shouldShow(70_000)).toBe(false);
    expect(t.hasOutstanding()).toBe(true);
    expect(t.msUntilChange(30_000)).toBeUndefined();
  });

  it('notice clears once the retry is past its wait, and returns if rejected again', () => {
    const t = new ThrottleNoticeTracker(NOTICE, GRACE);
    t.throttled('a', 0, 20_000);
    t.throttled('a', 20_050, 40_050); // rejected again on retry
    expect(t.shouldShow(35_000)).toBe(true);
    expect(t.msUntilChange(35_000)).toBe(40_050 + GRACE + 1 - 35_000);
    expect(t.shouldShow(42_051)).toBe(false); // retry accepted, now just slow
    t.throttled('a', 50_000, 70_000); // throttled again later
    expect(t.shouldShow(50_000)).toBe(true);
  });

  it('request that settles never triggers', () => {
    const t = new ThrottleNoticeTracker(NOTICE, GRACE);
    t.throttled('a', 0, 40_000);
    t.settled('a');
    expect(t.shouldShow(35_000)).toBe(false);
    expect(t.msUntilChange(35_000)).toBeUndefined();
    expect(t.hasOutstanding()).toBe(false);
  });

  it('many requests: one notice while any qualifies', () => {
    const t = new ThrottleNoticeTracker(NOTICE, GRACE);
    t.throttled('a', 0, 50_000);
    t.throttled('b', 10_000, 60_000);
    t.settled('a');
    expect(t.shouldShow(35_000)).toBe(false); // b only 25s in
    expect(t.shouldShow(40_000)).toBe(true);
    t.settled('b');
    expect(t.shouldShow(40_000)).toBe(false);
    expect(t.hasOutstanding()).toBe(false);
  });

  it('repeated throttled events keep the first timestamp', () => {
    const t = new ThrottleNoticeTracker(NOTICE, GRACE);
    t.throttled('a', 0, 25_000);
    t.throttled('a', 25_000, 45_000);
    expect(t.shouldShow(30_000)).toBe(true);
  });

  it('settling an unknown id is harmless', () => {
    const t = new ThrottleNoticeTracker(NOTICE, GRACE);
    t.settled('nope');
    expect(t.hasOutstanding()).toBe(false);
  });
});
