import { ThrottleNoticeTracker } from '../ThrottleNoticeTracker';

describe('ThrottleNoticeTracker', () => {
  it('defaults to a 30s notice threshold', () => {
    const t = new ThrottleNoticeTracker();
    t.throttled('a', 0);
    expect(t.shouldShow(29_999)).toBe(false);
    expect(t.shouldShow(30_000)).toBe(true);
  });

  it('no notice before 30s', () => {
    const t = new ThrottleNoticeTracker(30_000);
    t.throttled('a', 0);
    expect(t.shouldShow(29_999)).toBe(false);
    expect(t.msUntilNotice(10_000)).toBe(20_000);
  });

  it('notice at 30s', () => {
    const t = new ThrottleNoticeTracker(30_000);
    t.throttled('a', 0);
    expect(t.shouldShow(30_000)).toBe(true);
    expect(t.msUntilNotice(45_000)).toBe(0);
  });

  it('request that recovers early never triggers', () => {
    const t = new ThrottleNoticeTracker(30_000);
    t.throttled('a', 0);
    t.settled('a');
    expect(t.shouldShow(60_000)).toBe(false);
    expect(t.msUntilNotice(60_000)).toBeUndefined();
    expect(t.hasOutstanding()).toBe(false);
  });

  it('many requests: driven by the earliest, cleared only when all settle', () => {
    const t = new ThrottleNoticeTracker(30_000);
    t.throttled('a', 0);
    t.throttled('b', 10_000);
    t.settled('a');
    expect(t.shouldShow(30_000)).toBe(false);
    expect(t.shouldShow(40_000)).toBe(true);
    expect(t.hasOutstanding()).toBe(true);
    t.settled('b');
    expect(t.hasOutstanding()).toBe(false);
  });

  it('repeated throttled events keep the first timestamp', () => {
    const t = new ThrottleNoticeTracker(30_000);
    t.throttled('a', 0);
    t.throttled('a', 25_000);
    expect(t.shouldShow(30_000)).toBe(true);
  });

  it('settling an unknown id is harmless', () => {
    const t = new ThrottleNoticeTracker(30_000);
    t.settled('nope');
    expect(t.hasOutstanding()).toBe(false);
  });
});
