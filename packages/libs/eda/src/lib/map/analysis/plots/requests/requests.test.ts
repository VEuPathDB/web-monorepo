import type { OverlayConfig } from '../../../../core';
import { barplotRequest } from './barplot';
import { boxplotRequest } from './boxplot';
import { histogramRequest } from './histogram';
import { lineplotRequest } from './lineplot';
import { scatterplotRequest } from './scatterplot';

const x = { entityId: 'ENT_shop', variableId: 'opened' };
const y = { entityId: 'ENT_shop', variableId: 'seats' };
const overlayVariable = { entityId: 'ENT_region', variableId: 'dv-1' };
const overlayConfig: OverlayConfig = {
  overlayType: 'categorical',
  overlayVariable,
  overlayValues: ['East', 'West'],
};

const common = {
  studyId: 'STUDY',
  filters: [],
  outputEntityId: 'ENT_shop',
};

// the extra prop is typed `Pick<config, 'binSpec'>`, so it is wrapped once
const binSpec = {
  binSpec: {
    binSpec: { type: 'binWidth' as const, value: 1, units: 'year' as const },
  },
};

// The builders return one object; build all five for the same inputs.
function buildAll(overlay: OverlayConfig | undefined) {
  return {
    lineplot: lineplotRequest({
      ...common,
      vizConfig: { xAxisVariable: x, yAxisVariable: y },
      overlayConfig: overlay,
      errorBars: 'FALSE',
      ...binSpec,
      valueSpec: 'mean',
    }),
    scatterplot: scatterplotRequest({
      ...common,
      vizConfig: { xAxisVariable: x, yAxisVariable: y },
      overlayConfig: overlay,
      valueSpec: 'raw',
    }),
    histogram: histogramRequest({
      ...common,
      vizConfig: { xAxisVariable: x },
      overlayConfig: overlay,
      ...binSpec,
      valueSpec: 'count',
      viewport: undefined,
    }),
    boxplot: boxplotRequest({
      ...common,
      vizConfig: { xAxisVariable: x, yAxisVariable: y },
      overlayConfig: overlay,
    }),
    barplot: barplotRequest({
      ...common,
      vizConfig: { xAxisVariable: x },
      overlayConfig: overlay,
    }),
  };
}

describe('map plot request builders', () => {
  it('send no overlayConfig when there is no overlay', () => {
    for (const [name, request] of Object.entries(buildAll(undefined)))
      expect([name, 'overlayConfig' in request.config]).toEqual([name, false]);
  });

  it('send the overlayConfig whenever there is one (not gated on the viz config)', () => {
    for (const [name, request] of Object.entries(buildAll(overlayConfig)))
      expect([
        name,
        'overlayConfig' in request.config && request.config,
      ]).toEqual([name, expect.objectContaining({ overlayConfig })]);
  });

  it('pass the study and filters through', () => {
    for (const request of Object.values(buildAll(overlayConfig))) {
      expect(request.studyId).toBe('STUDY');
      expect(request.filters).toEqual([]);
    }
  });
});

describe('barplotRequest output entity', () => {
  it('uses the entity the plot supplies', () => {
    const request = barplotRequest({
      ...common,
      outputEntityId: 'ENT_least_ancestral',
      vizConfig: { xAxisVariable: x },
      overlayConfig,
    });
    expect(request.config.outputEntityId).toBe('ENT_least_ancestral');
  });

  it("falls back to the x variable's entity", () => {
    const request = barplotRequest({
      studyId: 'STUDY',
      filters: [],
      vizConfig: { xAxisVariable: x },
      overlayConfig,
    });
    expect(request.config.outputEntityId).toBe('ENT_shop');
  });
});
