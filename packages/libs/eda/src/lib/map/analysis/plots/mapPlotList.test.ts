import { Computation } from '../../../core/types/visualization';
import { listMapPlots, MAP_PLOT_APPLICATION_CONTEXT } from './mapPlotList';

function computation(
  computationId: string,
  type: string,
  visualizations: Array<{ id: string; applicationContext?: string }>
): Computation {
  return {
    computationId,
    descriptor: { type, configuration: undefined },
    visualizations: visualizations.map(({ id, applicationContext }) => ({
      visualizationId: id,
      descriptor: {
        type: 'lineplot',
        configuration: {},
        ...(applicationContext != null ? { applicationContext } : {}),
      },
    })),
  };
}

describe('listMapPlots', () => {
  it('lists map-tagged visualizations of standalone-map computations, across computations', () => {
    const plots = listMapPlots([
      computation('c1', 'standalone-map-xyrelationships', [
        { id: 'a', applicationContext: MAP_PLOT_APPLICATION_CONTEXT },
      ]),
      computation('c2', 'standalone-map-countsandproportions', [
        { id: 'b', applicationContext: MAP_PLOT_APPLICATION_CONTEXT },
      ]),
    ]);
    expect(plots.map((p) => p.visualization.visualizationId)).toEqual([
      'a',
      'b',
    ]);
    expect(plots.map((p) => p.computation.computationId)).toEqual(['c1', 'c2']);
  });

  it('ignores pass computations, untagged plots and plots tagged with a marker type (old map plots)', () => {
    expect(
      listMapPlots([
        computation('c1', 'pass', [
          { id: 'a', applicationContext: MAP_PLOT_APPLICATION_CONTEXT },
        ]),
        computation('c2', 'standalone-map-xyrelationships', [
          { id: 'b' },
          { id: 'c', applicationContext: 'pie' },
        ]),
      ])
    ).toEqual([]);
  });
});
