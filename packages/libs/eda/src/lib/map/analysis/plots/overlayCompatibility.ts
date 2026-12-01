import { StudyEntity } from '../../../core/types/study';
import { VariableDescriptor } from '../../../core/types/variable';
import {
  DataElementConstraintRecord,
  incompatibleVariablesForInput,
  VariablesByInputName,
} from '../../../core/utils/data-element-constraints';

const OVERLAY_INPUT = 'overlayVariable';

/**
 * The variables a plot's own inputs have selected (x-axis, y-axis, facet...),
 * read from its saved configuration: every entry that is a variable. The
 * overlay is left out, because it is what is being chosen.
 */
export function plotInputSelections(
  configuration: unknown
): VariablesByInputName {
  if (configuration == null || typeof configuration !== 'object') return {};
  return Object.fromEntries(
    Object.entries(configuration).filter(
      (entry): entry is [string, VariableDescriptor] =>
        entry[0] !== OVERLAY_INPUT && VariableDescriptor.is(entry[1])
    )
  );
}

/**
 * The variables that cannot color this plot, given its other inputs: the same
 * rule that greys out choices in the visualization's own overlay picker.
 */
export function incompatibleOverlayVariables(
  configuration: unknown,
  entities: StudyEntity[],
  constraints: DataElementConstraintRecord[] | undefined,
  dataElementDependencyOrder: string[][] | undefined
): VariableDescriptor[] {
  return incompatibleVariablesForInput(
    OVERLAY_INPUT,
    entities,
    constraints,
    dataElementDependencyOrder,
    plotInputSelections(configuration)
  );
}

export function isVariableIn(
  variable: VariableDescriptor | undefined,
  variables: VariableDescriptor[]
): boolean {
  return (
    variable != null &&
    variables.some(
      (other) =>
        other.entityId === variable.entityId &&
        other.variableId === variable.variableId
    )
  );
}
