import { OverlayConfig } from '../../../core';
import { DERIVED_VARIABLES_CATEGORY_ID } from '../../../core/derivedVariables/metadata';
import { Variable } from '../../../core/types/study';
import { VariableDescriptor } from '../../../core/types/variable';

/**
 * Where a map plot's overlay comes from. Stored in the saved
 * visualisation's configuration as `overlaySource`.
 */
export type PlotOverlaySource =
  | { kind: 'none' }
  /** follows the active marker configuration's overlay, live */
  | { kind: 'marker' }
  | { kind: 'derived'; variable: VariableDescriptor };

export interface DerivedOverlayChoice {
  descriptor: VariableDescriptor;
  /** the levels of the derived variable, from its metadata */
  vocabulary: string[];
}

/** A categorical overlay for a derived variable; no distribution lookup needed. */
export function derivedVariableOverlayConfig(
  variable: VariableDescriptor,
  vocabulary: string[]
): OverlayConfig {
  return {
    overlayType: 'categorical',
    overlayVariable: variable,
    overlayValues: vocabulary,
  };
}

/**
 * The overlay config to send for a plot, and a note for the plot to show
 * when the chosen overlay cannot be used (the plot then has no overlay).
 */
export function resolveOverlay(
  source: PlotOverlaySource,
  markerOverlayConfig: OverlayConfig | undefined,
  derived: DerivedOverlayChoice[]
): { overlayConfig: OverlayConfig | undefined; note?: string } {
  switch (source.kind) {
    case 'none':
      return { overlayConfig: undefined };
    case 'marker':
      return markerOverlayConfig == null
        ? {
            overlayConfig: undefined,
            note: 'The map markers have no variable to colour by, so this plot has no overlay.',
          }
        : { overlayConfig: markerOverlayConfig };
    case 'derived': {
      const match = derived.find(
        ({ descriptor }) =>
          descriptor.entityId === source.variable.entityId &&
          descriptor.variableId === source.variable.variableId
      );
      return match == null
        ? {
            overlayConfig: undefined,
            note: 'The variable used for this plot no longer exists, so it has no overlay.',
          }
        : {
            overlayConfig: derivedVariableOverlayConfig(
              match.descriptor,
              match.vocabulary
            ),
          };
    }
  }
}

/** True for variables created in this analysis ("Create variables"). */
export function isDerivedVariable(variable: Variable): boolean {
  return variable.parentId === DERIVED_VARIABLES_CATEGORY_ID;
}
