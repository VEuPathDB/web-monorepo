import { useState } from 'react';
import { ExpandLess, ExpandMore, DeleteOutline } from '@material-ui/icons';
import { AnalysisState, PromiseHookState } from '../../../core';
import { FullScreenVisualization } from '../../../core/components/visualizations/VisualizationsContainer';
import { EntityCounts } from '../../../core/hooks/entityCounts';
import { Filter } from '../../../core/types/filter';
import { GeoConfig } from '../../../core/types/geoConfig';
import { VariableDescriptor } from '../../../core/types/variable';
import { ComputationAppOverview } from '../../../core/types/visualization';
import { IconButton, mapUi } from '../layout/ui';
import { MapPlotEntry } from './mapPlotList';
import { useMapPlotPlugins } from './mapPlotPlugins';

interface Props extends MapPlotEntry {
  analysisState: AnalysisState;
  apps: ComputationAppOverview[];
  geoConfigs: GeoConfig[];
  /** the analysis's filters plus the little filters for the plots' scope */
  filters: Filter[];
  totalCounts: PromiseHookState<EntityCounts>;
  filteredCounts: PromiseHookState<EntityCounts>;
  toggleStarredVariable: (variable: VariableDescriptor) => void;
  /** says which records the plot covers (see `plotScopeSubtitle`) */
  scopeSubtitle: string;
  onRemove: () => void;
}

/**
 * One plot in the Plots tab. Each plot has its own plugin set because the
 * plugins carry the plot's overlay and scope subtitle.
 */
export function MapPlot({
  computation,
  visualization,
  analysisState,
  apps,
  geoConfigs,
  filters,
  totalCounts,
  filteredCounts,
  toggleStarredVariable,
  scopeSubtitle,
  onRemove,
}: Props) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const plugins = useMapPlotPlugins({
    overlayConfig: undefined,
    scopeSubtitle,
  });
  const app = apps.find(({ name }) => name === computation.descriptor.type);
  const computationPlugin = plugins[computation.descriptor.type];
  const overview = app?.visualizations.find(
    ({ name }) => name === visualization.descriptor.type
  );
  const title = visualization.displayName || overview?.displayName || 'Plot';

  return (
    <section
      aria-label={title}
      css={{
        border: mapUi.border,
        borderRadius: mapUi.radius,
        margin: '8px 0',
        background: 'white',
      }}
    >
      <header
        css={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 8px',
          borderBottom: isCollapsed ? 'none' : mapUi.border,
        }}
      >
        <span css={{ flex: 1, fontWeight: 600 }}>{title}</span>
        <IconButton
          title={isCollapsed ? 'Show this plot' : 'Collapse this plot'}
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? <ExpandMore /> : <ExpandLess />}
        </IconButton>
        <IconButton title="Remove this plot" onClick={onRemove}>
          <DeleteOutline />
        </IconButton>
      </header>
      {!isCollapsed && app != null && computationPlugin != null && (
        <div css={{ padding: 8, overflowX: 'auto' }}>
          <FullScreenVisualization
            analysisState={analysisState}
            computation={computation}
            computationPlugin={computationPlugin}
            visualizationPlugins={computationPlugin.visualizationPlugins}
            visualizationsOverview={app.visualizations}
            geoConfigs={geoConfigs}
            computationAppOverview={app}
            filters={filters}
            starredVariables={
              analysisState.analysis?.descriptor.starredVariables ?? []
            }
            toggleStarredVariable={toggleStarredVariable}
            totalCounts={totalCounts}
            filteredCounts={filteredCounts}
            isSingleAppMode
            disableThumbnailCreation
            id={visualization.visualizationId}
            actions={<></>}
            plugins={plugins}
          />
        </div>
      )}
    </section>
  );
}
