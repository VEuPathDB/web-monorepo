import { Computation, Visualization } from '../../../core/types/visualization';

/** Tags the visualizations that belong to the map's Plots tab. */
export const MAP_PLOT_APPLICATION_CONTEXT = 'map';

export interface MapPlotEntry {
  computation: Computation;
  visualization: Visualization;
}

/**
 * The analysis's map plots: `standalone-map-*` visualizations tagged for the
 * map. Plots saved by the old map were tagged with a marker type, so they are
 * not listed (and stay in the analysis untouched).
 */
export function listMapPlots(computations: Computation[]): MapPlotEntry[] {
  return computations
    .filter(({ descriptor }) => descriptor.type.startsWith('standalone-map'))
    .flatMap((computation) =>
      computation.visualizations
        .filter(
          ({ descriptor }) =>
            descriptor.applicationContext === MAP_PLOT_APPLICATION_CONTEXT
        )
        .map((visualization) => ({ computation, visualization }))
    );
}
