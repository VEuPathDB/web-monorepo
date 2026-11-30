import { Bounds } from '@veupathdb/components/lib/map/Types';

/** how much of the saved view's span the shown view may differ by */
const TOLERANCE = 0.02;

/**
 * Does the map, as first drawn, already show (nearly) what was saved? If so
 * leave it alone: re-fitting would only risk drifting by a zoom level. If not
 * (the window or panels are a different size from when it was saved) the saved
 * area should be fitted to the map as it is now.
 */
export function needsRefit(shown: Bounds, saved: Bounds): boolean {
  const latSpan = Math.abs(saved.northEast.lat - saved.southWest.lat);
  const lngSpan = Math.abs(saved.northEast.lng - saved.southWest.lng);
  const off = (a: number, b: number, span: number) =>
    Math.abs(a - b) > span * TOLERANCE;
  return (
    off(shown.southWest.lat, saved.southWest.lat, latSpan) ||
    off(shown.northEast.lat, saved.northEast.lat, latSpan) ||
    off(shown.southWest.lng, saved.southWest.lng, lngSpan) ||
    off(shown.northEast.lng, saved.northEast.lng, lngSpan)
  );
}
