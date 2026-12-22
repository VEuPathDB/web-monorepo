import { VariableDescriptor } from '../../../core/types/variable';
import { PlotOverlaySource } from './plotOverlay';

/**
 * The overlay picker's option values are strings; these convert to and from
 * the saved `PlotOverlaySource`.
 */
export function overlaySourceToValue(source: PlotOverlaySource): string {
  switch (source.kind) {
    case 'none':
      return 'none';
    case 'marker':
      return 'marker';
    case 'derived':
      return derivedValue(source.variable);
  }
}

export function derivedValue({
  entityId,
  variableId,
}: VariableDescriptor): string {
  return `derived:${JSON.stringify([entityId, variableId])}`;
}

export function valueToOverlaySource(value: string): PlotOverlaySource {
  if (value === 'marker') return { kind: 'marker' };
  if (value.startsWith('derived:')) {
    try {
      const parsed: unknown = JSON.parse(value.slice('derived:'.length));
      if (
        Array.isArray(parsed) &&
        typeof parsed[0] === 'string' &&
        typeof parsed[1] === 'string'
      )
        return {
          kind: 'derived',
          variable: { entityId: parsed[0], variableId: parsed[1] },
        };
    } catch {
      // fall through to no overlay
    }
  }
  return { kind: 'none' };
}
