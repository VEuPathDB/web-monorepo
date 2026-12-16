import type { OverlayConfig } from '../../../../core';
import type { BoxplotConfig } from '../../../../core/components/visualizations/implementations/BoxplotVisualization';
import type { RequestOptionProps } from '../../../../core/components/visualizations/options/types';

/** Request for a `standalone-map-distributions` boxplot. */
export function boxplotRequest(
  props: RequestOptionProps<BoxplotConfig> & {
    overlayConfig: OverlayConfig | undefined;
  }
) {
  const { studyId, filters, vizConfig, outputEntityId, overlayConfig } = props;

  return {
    studyId,
    filters,
    config: {
      xAxisVariable: vizConfig.xAxisVariable,
      yAxisVariable: vizConfig.yAxisVariable,
      ...(overlayConfig ? { overlayConfig } : {}),
      outputEntityId,
    },
  };
}
