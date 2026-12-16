import type { HistogramRequestParams, OverlayConfig } from '../../../../core';
import type { HistogramConfig } from '../../../../core/components/visualizations/implementations/HistogramVisualization';
import type { RequestOptionProps } from '../../../../core/components/visualizations/options/types';

export type MapHistogramExtraProps = {
  binSpec: Pick<HistogramRequestParams['config'], 'binSpec'>;
  valueSpec: HistogramRequestParams['config']['valueSpec'];
  viewport: { xMin: string | number; xMax: string | number } | undefined;
};

/** Request for a `standalone-map-distributions` histogram or timeline. */
export function histogramRequest(
  props: RequestOptionProps<HistogramConfig> &
    MapHistogramExtraProps & { overlayConfig: OverlayConfig | undefined }
) {
  const {
    studyId,
    filters,
    vizConfig,
    outputEntityId,
    overlayConfig,
    binSpec,
    valueSpec,
    viewport,
  } = props;

  return {
    studyId,
    filters,
    config: {
      outputEntityId,
      xAxisVariable: vizConfig.xAxisVariable,
      barMode: 'stack',
      ...binSpec,
      valueSpec,
      ...(overlayConfig ? { overlayConfig } : {}),
      viewport,
    },
  };
}
