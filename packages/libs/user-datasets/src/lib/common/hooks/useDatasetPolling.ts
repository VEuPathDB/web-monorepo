import { StatusInfo } from '@veupathdb/vdi-client';
import { useEffect, useRef, useState } from 'react';
import { getPollingDisposition, getPollingIntervalMs } from '../../workspace/manage/polling/polling-schedule';

interface UseDatasetPollingOptions {
  status: StatusInfo | undefined;
  projectId: string;
  /** Refreshes the dataset. Rejections are swallowed; the loop retries. */
  onPoll: () => Promise<unknown>;
  /**
   * Bump this to request one extra poll shortly after something that may have
   * changed the dataset's status (e.g. an edit that triggers a reinstall).
   * Needed because the main loop does not run at all while the status is
   * terminal, and the backend may not have flipped the status yet when the
   * edit's own refetch lands. If the extra poll finds a non-terminal status,
   * the main loop takes over as usual.
   */
  refreshKey?: number;
}

/** Gives the backend a moment to move the status after an edit. */
const REFRESH_DELAY_MS = 2000;

/**
 * Polls for dataset status until it reaches a terminal state.
 *
 * Uses a recursive setTimeout rather than setInterval: the next tick is only
 * scheduled once the current request settles, so requests can never overlap
 * and a slow response cannot stack up a queue of pending polls.
 */
export function useDatasetPolling({
  status,
  projectId,
  onPoll,
  refreshKey = 0,
}: UseDatasetPollingOptions): { isPolling: boolean; isChecking: boolean } {
  const [isChecking, setIsChecking] = useState(false);

  const disposition = getPollingDisposition(status, projectId);
  const isPolling = disposition !== 'stop';

  // Held in a ref so that changing the callback identity between renders does
  // not tear down and restart the loop.
  const onPollRef = useRef(onPoll);
  onPollRef.current = onPoll;

  // True from a refreshKey bump until the extra poll settles, so the caller can
  // show activity during the REFRESH_DELAY_MS wait too.
  const [isRefreshPending, setIsRefreshPending] = useState(false);

  useEffect(() => {
    if (refreshKey === 0) return;
    let cancelled = false;
    setIsRefreshPending(true);
    const timeoutId = setTimeout(async () => {
      try {
        await onPollRef.current();
      } catch {
        // Best effort; the main loop (if running) retries on its own.
      }
      if (!cancelled) setIsRefreshPending(false);
    }, REFRESH_DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [refreshKey]);

  useEffect(() => {
    if (!isPolling) return;

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let pollCount = 0;
    // Guards against onVisibilityChange starting a second concurrent poll
    // while a tick's request is still in flight. timeoutId alone is not
    // sufficient for this: it is undefined for the entire span between a
    // tick starting its request and that request settling (schedule() runs
    // only after), so a rapid hide/show/hide/show during that window would
    // otherwise find no timer to clear and call tick() again.
    let inFlight = false;

    const schedule = () => {
      timeoutId = setTimeout(
        tick,
        getPollingIntervalMs(pollCount, disposition)
      );
    };

    const tick = async () => {
      if (cancelled) return;
      if (document.hidden) {
        // Nothing to show a hidden tab. Re-check on the same cadence; the
        // visibilitychange listener below fires an immediate poll on return.
        schedule();
        return;
      }

      setIsChecking(true);
      inFlight = true;
      try {
        await onPollRef.current();
      } catch {
        // Transient failure: keep the loop alive and try again next tick.
      } finally {
        inFlight = false;
      }
      // Reset isChecking on the cancelled path too, so correctness does not
      // depend solely on the `isPolling &&` mask applied to the returned
      // value — if this effect ever restarts (e.g. a status transitioning
      // back to a polling disposition), isChecking should not still be true
      // from a stale in-flight request.
      setIsChecking(false);
      if (cancelled) return;
      pollCount += 1;
      schedule();
    };

    const onVisibilityChange = () => {
      if (document.hidden || cancelled || inFlight) return;
      // The user just came back — refresh now and restart the backoff, rather
      // than making them wait out a 15s interval that elapsed off-screen.
      if (timeoutId) clearTimeout(timeoutId);
      pollCount = 0;
      tick();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    schedule();

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isPolling, disposition]);

  return {
    isPolling: isPolling || isRefreshPending,
    isChecking: isPolling && isChecking,
  };
}
