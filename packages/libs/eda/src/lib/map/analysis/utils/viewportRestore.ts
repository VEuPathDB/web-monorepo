import { Bounds } from '@veupathdb/components/lib/map/Types';

/** how much of the saved view's span the shown view may differ by */
const TOLERANCE = 0.02;
const WORLD = 360;

/**
 * The area the map should be fitted to as it first appears, or undefined if it
 * already shows (nearly) what was saved: re-fitting then would only risk
 * drifting by a zoom level. A refit is needed when the window or panels are a
 * different size from when the view was saved (or shared).
 *
 * `shown` is Leaflet's own bounds, whose longitudes run on past ±180 across
 * the copies of the world. `saved` was folded into -180..180 one longitude at
 * a time (`constrainLongitudeToMainWorld` in the components package), so a
 * view across the dateline is saved with west > east, and the whole world as
 * west just past east. The saved area is unfolded and moved onto the copy of
 * the world being shown before it is compared or returned.
 */
export function boundsToRefit(
  shown: Bounds,
  saved: Bounds
): Bounds | undefined {
  const west = saved.southWest.lng;
  const east =
    saved.northEast.lng > west
      ? saved.northEast.lng
      : saved.northEast.lng + WORLD;
  const lngSpan = east - west;
  // the whole world: the saved center and zoom already show it
  if (lngSpan >= WORLD - 1e-6) return undefined;

  const shownCenter = (shown.southWest.lng + shown.northEast.lng) / 2;
  const shift = Math.round((shownCenter - (west + east) / 2) / WORLD) * WORLD;
  const target: Bounds = {
    southWest: { lat: saved.southWest.lat, lng: west + shift },
    northEast: { lat: saved.northEast.lat, lng: east + shift },
  };

  const latSpan = target.northEast.lat - target.southWest.lat;
  // as saved, latitudes stop at the poles
  const clampLat = (lat: number) => Math.max(-90, Math.min(90, lat));
  const off = (a: number, b: number, span: number) =>
    Math.abs(a - b) > span * TOLERANCE;
  const needsRefit =
    off(clampLat(shown.southWest.lat), target.southWest.lat, latSpan) ||
    off(clampLat(shown.northEast.lat), target.northEast.lat, latSpan) ||
    off(shown.southWest.lng, target.southWest.lng, lngSpan) ||
    off(shown.northEast.lng, target.northEast.lng, lngSpan);
  return needsRefit ? target : undefined;
}
