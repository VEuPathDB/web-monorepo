import type { OverlayConfig } from '../../../../core';
import type { BarplotConfig } from '../../../../core/components/visualizations/implementations/BarplotVisualization';
import type { RequestOptionProps } from '../../../../core/components/visualizations/options/types';

/**
 * Request for a `standalone-map-countsandproportions` barplot. The output
 * entity is the one the plot supplies (the least ancestral of its
 * variables, which matters when the overlay is on an ancestor entity), else
 * the x variable's entity.
 */
export function barplotRequest(
  props: RequestOptionProps<BarplotConfig> & {
    overlayConfig: OverlayConfig | undefined;
  }
) {
  const { studyId, filters, vizConfig, outputEntityId, overlayConfig } = props;

  return {
    studyId,
    filters,
    config: {
      outputEntityId: outputEntityId ?? vizConfig.xAxisVariable?.entityId,
      xAxisVariable: vizConfig.xAxisVariable,
      ...(overlayConfig ? { overlayConfig } : {}),
      barMode: 'group',
      valueSpec: 'count',
    },
  };
}
