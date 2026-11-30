import { mapUi } from '../layout/ui';
import {
  derivedValue,
  overlaySourceToValue,
  valueToOverlaySource,
} from './overlayChoice';
import { DerivedOverlayChoice, PlotOverlaySource } from './plotOverlay';

interface Props {
  source: PlotOverlaySource;
  onChange: (source: PlotOverlaySource) => void;
  /** name of the map's marker variable, if the markers have an overlay */
  markerVariableName: string | undefined;
  derived: DerivedOverlayChoice[];
}

/**
 * Chooses what colours a plot: nothing, the map's marker variable (following
 * it live), or a variable made in "Create variables".
 */
export function OverlayPicker({
  source,
  onChange,
  markerVariableName,
  derived,
}: Props) {
  const markerUsable = markerVariableName != null;
  return (
    <label
      css={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}
    >
      <span css={{ color: mapUi.muted }}>Colour by</span>
      <select
        css={{ flex: 1, minWidth: 0 }}
        value={overlaySourceToValue(source)}
        onChange={(event) => onChange(valueToOverlaySource(event.target.value))}
      >
        <option value="none">No overlay</option>
        <option
          value="marker"
          disabled={!markerUsable}
          title={
            markerUsable
              ? undefined
              : 'The current map markers have no variable to colour by.'
          }
        >
          {markerUsable
            ? `Map marker variable (${markerVariableName})`
            : 'Map marker variable (not available for these markers)'}
        </option>
        {derived.length > 0 && (
          <optgroup label="Created in this analysis">
            {derived.map(({ descriptor, displayName }) => (
              <option
                key={derivedValue(descriptor)}
                value={derivedValue(descriptor)}
              >
                {displayName}
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </label>
  );
}
