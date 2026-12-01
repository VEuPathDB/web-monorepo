import { mapUi } from '../layout/ui';
import {
  derivedValue,
  overlaySourceToValue,
  valueToOverlaySource,
} from './overlayChoice';
import { VariableDescriptor } from '../../../core/types/variable';
import { isVariableIn } from './overlayCompatibility';
import { DerivedOverlayChoice, PlotOverlaySource } from './plotOverlay';

interface Props {
  source: PlotOverlaySource;
  onChange: (source: PlotOverlaySource) => void;
  /** name of the map's marker variable, if the markers have an overlay */
  markerVariableName: string | undefined;
  /** the marker overlay's variable, to check it against `incompatible` */
  markerVariable: VariableDescriptor | undefined;
  derived: DerivedOverlayChoice[];
  /** variables that cannot color this plot, given its other inputs */
  incompatible: VariableDescriptor[];
}

const INCOMPATIBLE_TITLE = "Can't be used with this plot's variables.";

/**
 * Chooses what colors a plot: nothing, the map's marker variable (following
 * it live), or a variable made in "Create variables".
 */
export function OverlayPicker({
  source,
  onChange,
  markerVariableName,
  markerVariable,
  derived,
  incompatible,
}: Props) {
  const markerAvailable = markerVariableName != null;
  const markerCompatible = !isVariableIn(markerVariable, incompatible);
  return (
    <label
      css={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}
    >
      <span css={{ color: mapUi.muted }}>Color by</span>
      <select
        css={{ flex: 1, minWidth: 0 }}
        value={overlaySourceToValue(source)}
        onChange={(event) => onChange(valueToOverlaySource(event.target.value))}
      >
        <option value="none">No overlay</option>
        <option
          value="marker"
          disabled={!markerAvailable || !markerCompatible}
          title={
            !markerAvailable
              ? 'The current map markers have no variable to color by.'
              : !markerCompatible
              ? INCOMPATIBLE_TITLE
              : undefined
          }
        >
          {markerAvailable
            ? `Map marker variable (${markerVariableName})`
            : 'Map marker variable (not available for these markers)'}
        </option>
        {derived.length > 0 && (
          <optgroup label="Created in this analysis">
            {derived.map(({ descriptor, displayName }) => {
              const compatible = !isVariableIn(descriptor, incompatible);
              return (
                <option
                  key={derivedValue(descriptor)}
                  value={derivedValue(descriptor)}
                  disabled={!compatible}
                  title={compatible ? undefined : INCOMPATIBLE_TITLE}
                >
                  {displayName}
                </option>
              );
            })}
          </optgroup>
        )}
      </select>
    </label>
  );
}
