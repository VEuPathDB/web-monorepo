import { PlotScope } from './plotScope';
import { mapUi } from '../layout/ui';

interface Props {
  scope: PlotScope;
  onChange: (scope: PlotScope) => void;
  /** is anything selected on the map? */
  hasSelection: boolean;
  /** is the timeline window in use? If not, the checkbox is disabled */
  timeWindowActive: boolean;
}

const extents: Array<{ value: PlotScope['extent']; label: string }> = [
  { value: 'all', label: 'All data' },
  { value: 'viewport', label: 'Visible map area' },
  { value: 'selection', label: 'Selection' },
];

/**
 * The one control that sets which records every plot covers. All options
 * also apply the analysis's own filters.
 */
export function PlotScopeControl({
  scope,
  onChange,
  hasSelection,
  timeWindowActive,
}: Props) {
  return (
    <fieldset
      css={{ border: 'none', margin: 0, padding: 0, fontSize: 13 }}
      aria-label="Records the plots cover"
    >
      <div css={{ fontWeight: 600, marginBottom: 4 }}>Plots cover</div>
      <div css={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px' }}>
        {extents.map(({ value, label }) => (
          <label key={value} css={{ whiteSpace: 'nowrap' }}>
            <input
              type="radio"
              name="plot-scope-extent"
              checked={scope.extent === value}
              onChange={() => onChange({ ...scope, extent: value })}
            />{' '}
            {label}
          </label>
        ))}
      </div>
      {scope.extent === 'selection' && !hasSelection && (
        <div css={{ color: mapUi.muted, marginTop: 4 }}>
          Nothing is selected on the map.
        </div>
      )}
      <label
        css={{
          display: 'block',
          marginTop: 6,
          color: timeWindowActive ? undefined : mapUi.muted,
        }}
        title={
          timeWindowActive
            ? undefined
            : 'No timeline window is set, so there is nothing to include.'
        }
      >
        <input
          type="checkbox"
          disabled={!timeWindowActive}
          checked={scope.includeTimeWindow}
          onChange={() =>
            onChange({ ...scope, includeTimeWindow: !scope.includeTimeWindow })
          }
        />{' '}
        Include the timeline window
      </label>
    </fieldset>
  );
}
