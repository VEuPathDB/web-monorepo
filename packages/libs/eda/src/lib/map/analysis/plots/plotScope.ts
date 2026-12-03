import * as t from 'io-ts';
import type { MapSelection } from '../appState';

/**
 * Which records the map's plots cover. One setting for all plots, saved in
 * the map's app state. Every extent also applies the analysis's own filters.
 */
export const PlotScope = t.type({
  extent: t.keyof({ all: null, viewport: null, selection: null }),
  /** also restrict to the time slider's window */
  includeTimeWindow: t.boolean,
});
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type PlotScope = t.TypeOf<typeof PlotScope>;

export const DEFAULT_PLOT_SCOPE: PlotScope = {
  extent: 'all',
  includeTimeWindow: true,
};

export type PlotScopePart = 'timeWindow' | 'viewport' | 'selection';

const NONE: PlotScopePart[] = [];
const TIME: PlotScopePart[] = ['timeWindow'];
const VIEWPORT: PlotScopePart[] = ['viewport'];
const TIME_VIEWPORT: PlotScopePart[] = ['timeWindow', 'viewport'];
const SELECTION: PlotScopePart[] = ['selection'];
const TIME_SELECTION: PlotScopePart[] = ['timeWindow', 'selection'];

/**
 * The map filters that apply for a scope. Returns one of a fixed set of
 * arrays, so equal scopes give the identical array (stable for hooks).
 */
export function plotScopeParts(scope: PlotScope): PlotScopePart[] {
  const { extent, includeTimeWindow } = scope;
  switch (extent) {
    case 'all':
      return includeTimeWindow ? TIME : NONE;
    case 'viewport':
      return includeTimeWindow ? TIME_VIEWPORT : VIEWPORT;
    case 'selection':
      return includeTimeWindow ? TIME_SELECTION : SELECTION;
  }
}

/**
 * True when plots are scoped to the selection but nothing is selected. Plots
 * must then show a message and request nothing, never fall back to the
 * viewport.
 */
export function isSelectionScopeEmpty(
  scope: PlotScope,
  appState: { selection?: MapSelection }
): boolean {
  return (
    scope.extent === 'selection' &&
    (appState.selection == null || appState.selection.prefixes.length === 0)
  );
}

/**
 * Says which records a plot covers, for the plot's subtitle. The time window
 * is mentioned only when it is on and there is an active window to apply.
 */
export function plotScopeSubtitle(
  scope: PlotScope,
  timeWindowActive: boolean
): string {
  const extent = {
    all: 'for all data in the current subset',
    viewport: 'for the visible map area',
    selection: 'for the selected locations',
  }[scope.extent];
  return scope.includeTimeWindow && timeWindowActive
    ? `${extent}, within the timeline window`
    : extent;
}
