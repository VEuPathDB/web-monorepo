import { RefObject, useLayoutEffect, useState } from 'react';

/**
 * an element's (border-box) width, kept up to date with a ResizeObserver;
 * change `mountKey` when the element may have been mounted or replaced
 */
export function useElementWidth(
  ref: RefObject<HTMLElement>,
  mountKey?: string
): number {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (element == null) {
      setWidth(0);
      return;
    }
    setWidth(element.getBoundingClientRect().width);
    const observer = new ResizeObserver(() =>
      setWidth(element.getBoundingClientRect().width)
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, mountKey]);
  return width;
}
