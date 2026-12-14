import { useEffect, useRef } from 'react';
import useSnackbar from '@veupathdb/coreui/lib/components/notifications/useSnackbar';
import { throttleEvents } from '../Utils/FetchWithRetry';
import { ThrottleNoticeTracker } from '../Utils/ThrottleNoticeTracker';

export const THROTTLE_NOTICE_MESSAGE =
  'The server is busy; your request is being retried…';

type SnackbarKey = ReturnType<
  ReturnType<typeof useSnackbar>['enqueueSnackbar']
>;

/**
 * Shows one persistent "server is busy" snackbar while any WDK request has
 * been throttled for longer than THROTTLE_NOTICE_AFTER_MS, and closes it when
 * no throttled requests remain. Must be used inside a SnackbarProvider.
 */
export function useThrottleNotification(): void {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const tracker = useRef(new ThrottleNoticeTracker());
  const openKey = useRef<SnackbarKey | undefined>(undefined);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const update = () => {
      const now = Date.now();
      const t = tracker.current;
      if (t.shouldShow(now) && openKey.current == null) {
        openKey.current = enqueueSnackbar(THROTTLE_NOTICE_MESSAGE, {
          persist: true,
        });
      }
      if (!t.hasOutstanding() && openKey.current != null) {
        closeSnackbar(openKey.current);
        openKey.current = undefined;
      }
      // At most one pending timer: for when the earliest outstanding request
      // crosses the notice threshold.
      if (timer != null) clearTimeout(timer);
      timer = undefined;
      const wait = t.msUntilNotice(now);
      if (wait != null && wait > 0) timer = setTimeout(update, wait);
    };

    const offThrottled = throttleEvents.onThrottled((event) => {
      tracker.current.throttled(event.id, event.firstThrottledAt);
      update();
    });
    const offSettled = throttleEvents.onSettled((event) => {
      tracker.current.settled(event.id);
      update();
    });

    return () => {
      offThrottled();
      offSettled();
      if (timer != null) clearTimeout(timer);
    };
  }, [enqueueSnackbar, closeSnackbar]);
}

/** Mount once inside a site's SnackbarProvider. Renders nothing. */
export function ThrottleNotification(): null {
  useThrottleNotification();
  return null;
}
