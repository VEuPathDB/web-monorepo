import { FloatingLayout } from '../../../core/components/layouts/FloatingLayout';
import { LayoutProps } from '../../../core/components/layouts/types';

/**
 * The map plots' layout when the plot's own legend should show. Markers'
 * overlays are explained by the map's legend, but a derived variable's
 * levels and colours appear nowhere else, so its plots show the
 * visualisation's own (checkable) legend, above the chart where it fits the
 * drawer's width.
 */
export function FloatingLayoutWithLegend(props: LayoutProps) {
  const { legendNode, legendStyles } = props;
  return (
    <div>
      {legendNode != null && legendNode !== false && (
        <div style={{ marginBottom: 8, ...legendStyles }}>{legendNode}</div>
      )}
      <FloatingLayout {...props} />
    </div>
  );
}
