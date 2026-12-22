import { LittleFilterFunc } from '../littleFilters';
import {
  selectionLittleFilter,
  timeSliderLittleFilter,
  viewportLittleFilters,
} from '../mapTypes/shared';
import { PlotScope, PlotScopePart, plotScopeParts } from './plotScope';

// not unit tested: importing mapTypes/shared needs the whole wdk-client tree,
// which jest cannot resolve. The logic worth testing is in plotScope.ts.
const funcForPart: Record<PlotScopePart, LittleFilterFunc> = {
  timeWindow: timeSliderLittleFilter,
  viewport: viewportLittleFilters,
  selection: selectionLittleFilter,
};

const cache = new Map<PlotScopePart[], LittleFilterFunc[]>();

/**
 * The little-filter functions for a plot scope, for `useLittleFilters`
 * (which needs a stable list: equal scopes give the identical array).
 */
export function plotScopeFilterFuncs(scope: PlotScope): LittleFilterFunc[] {
  const parts = plotScopeParts(scope);
  let funcs = cache.get(parts);
  if (funcs == null) {
    funcs = parts.map((part) => funcForPart[part]);
    cache.set(parts, funcs);
  }
  return funcs;
}
