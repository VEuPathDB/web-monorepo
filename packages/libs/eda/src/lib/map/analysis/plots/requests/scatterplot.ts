import type { OverlayConfig, ScatterplotRequestParams } from '../../../../core';
import type { ScatterplotConfig } from '../../../../core/components/visualizations/implementations/ScatterplotVisualization';
import type { RequestOptionProps } from '../../../../core/components/visualizations/options/types';

export type MapScatterplotExtraProps = {
  valueSpec: ScatterplotRequestParams['config']['valueSpec'] | undefined;
};

/** Request for a `standalone-map-xyrelationships` scatterplot. */
export function scatterplotRequest(
  props: RequestOptionProps<ScatterplotConfig> &
    MapScatterplotExtraProps & { overlayConfig: OverlayConfig | undefined }
) {
  const {
    studyId,
    filters,
    vizConfig,
    outputEntityId,
    overlayConfig,
    valueSpec,
  } = props;

  return {
    studyId,
    filters,
    config: {
      outputEntityId,
      xAxisVariable: vizConfig.xAxisVariable,
      yAxisVariable: vizConfig.yAxisVariable,
      valueSpec,
      ...(overlayConfig ? { overlayConfig } : {}),
    },
  };
}
