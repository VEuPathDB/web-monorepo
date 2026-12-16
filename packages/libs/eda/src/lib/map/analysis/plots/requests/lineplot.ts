import type { LineplotRequestParams, OverlayConfig } from '../../../../core';
import type { LineplotConfig } from '../../../../core/components/visualizations/implementations/LineplotVisualization';
import type { RequestOptionProps } from '../../../../core/components/visualizations/options/types';

export type MapLineplotExtraProps = {
  errorBars: 'TRUE' | 'FALSE';
  binSpec: Pick<LineplotRequestParams['config'], 'binSpec'>;
  valueSpec: LineplotRequestParams['config']['valueSpec'];
};

/** Request for a `standalone-map-xyrelationships` lineplot or timeseries. */
export function lineplotRequest(
  props: RequestOptionProps<LineplotConfig> &
    MapLineplotExtraProps & { overlayConfig: OverlayConfig | undefined }
) {
  const {
    studyId,
    filters,
    vizConfig,
    outputEntityId,
    overlayConfig,
    errorBars,
    binSpec,
    valueSpec,
  } = props;

  return {
    studyId,
    filters,
    config: {
      outputEntityId,
      xAxisVariable: vizConfig.xAxisVariable,
      yAxisVariable: vizConfig.yAxisVariable,
      ...binSpec,
      valueSpec,
      // the map decides the overlay, not the viz's own overlay variable
      ...(overlayConfig ? { overlayConfig } : {}),
      errorBars,
      ...(valueSpec === 'proportion'
        ? {
            yAxisNumeratorValues: vizConfig.numeratorValues,
            yAxisDenominatorValues: vizConfig.denominatorValues,
          }
        : {}),
    },
  };
}
