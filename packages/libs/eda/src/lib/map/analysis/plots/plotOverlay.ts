import * as t from 'io-ts';
import { OverlayConfig } from '../../../core';
import { DERIVED_VARIABLES_CATEGORY_ID } from '../../../core/derivedVariables/metadata';
import { StudyEntity, VariableTreeNode } from '../../../core/types/study';
import { VariableDescriptor } from '../../../core/types/variable';

/**
 * Where a map plot's overlay comes from. Saved in the map's app state, keyed
 * by the plot's visualisation id (see `AppState.plotOverlays`).
 */
export const PlotOverlaySource = t.union([
  t.type({ kind: t.literal('none') }),
  /** follows the active marker configuration's overlay, live */
  t.type({ kind: t.literal('marker') }),
  t.type({ kind: t.literal('derived'), variable: VariableDescriptor }),
]);
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type PlotOverlaySource = t.TypeOf<typeof PlotOverlaySource>;

export interface DerivedOverlayChoice {
  descriptor: VariableDescriptor;
  displayName: string;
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
export function isDerivedVariable(variable: VariableTreeNode): boolean {
  return variable.parentId === DERIVED_VARIABLES_CATEGORY_ID;
}

/**
 * The derived variables that can be a plot's overlay: the categorical ones
 * in the study tree the plots see (which has them added by the provider).
 */
export function derivedOverlayChoices(
  entities: StudyEntity[]
): DerivedOverlayChoice[] {
  return entities.flatMap((entity) =>
    entity.variables.flatMap((variable) =>
      isDerivedVariable(variable) &&
      variable.type === 'string' &&
      variable.vocabulary != null &&
      variable.vocabulary.length > 0
        ? [
            {
              descriptor: { entityId: entity.id, variableId: variable.id },
              displayName: variable.displayName,
              vocabulary: variable.vocabulary,
            },
          ]
        : []
    )
  );
}
