import { useMemo, useState } from 'react';
import { AnalysisState, OverlayConfig, PromiseHookState } from '../../../core';
import { StartPage } from '../../../core/components/computations/StartPage';
import { DerivedVariablesProvider } from '../../../core/derivedVariables/DerivedVariablesProvider';
import { useStudyEntities } from '../../../core/hooks/workspace';
import { EntityCounts } from '../../../core/hooks/entityCounts';
import { Filter } from '../../../core/types/filter';
import { GeoConfig } from '../../../core/types/geoConfig';
import { VariableDescriptor } from '../../../core/types/variable';
import { ComputationAppOverview } from '../../../core/types/visualization';
import { PanelHeader, PanelSection, TextButton, mapUi } from '../layout/ui';
import { MapPlot } from './MapPlot';
import { listMapPlots, MAP_PLOT_APPLICATION_CONTEXT } from './mapPlotList';
import { useMapPlotPlugins } from './mapPlotPlugins';
import { derivedOverlayChoices, PlotOverlaySource } from './plotOverlay';
import { PlotScope } from './plotScope';
import { PlotScopeControl } from './PlotScopeControl';

const NARROW_WIDTH = mapUi.selectionPanelWidth;
const WIDE_WIDTH = 760;
// the same objects every render, so a plot can memoize on its overlay source
const MARKER_OVERLAY_SOURCE: PlotOverlaySource = { kind: 'marker' };
const NO_OVERLAY_SOURCE: PlotOverlaySource = { kind: 'none' };

interface Props {
  analysisState: AnalysisState;
  apps: ComputationAppOverview[];
  geoConfigs: GeoConfig[];
  /** the analysis's filters plus the little filters for the plots' scope */
  plotFilters: Filter[];
  scope: PlotScope;
  onScopeChange: (scope: PlotScope) => void;
  /** is anything selected on the map? */
  hasSelection: boolean;
  /** is the timeline window in use? */
  timeWindowActive: boolean;
  /** the map's marker overlay, which plots can follow */
  markerOverlay: { overlayConfig?: OverlayConfig; variableName?: string };
  /** each plot's overlay choice, by visualization id (saved in app state) */
  plotOverlays: Record<string, PlotOverlaySource> | undefined;
  onPlotOverlaysChange: (overlays: Record<string, PlotOverlaySource>) => void;
  /** plots with their controls hidden, by visualization id (saved) */
  plotControlsHidden: Record<string, boolean> | undefined;
  onPlotControlsHiddenChange: (hidden: Record<string, boolean>) => void;
  /** collapsed plots, by visualization id (saved) */
  plotsCollapsed: Record<string, boolean> | undefined;
  onPlotsCollapsedChange: (collapsed: Record<string, boolean>) => void;
  /** the wide form of the tab (saved) */
  isWide: boolean;
  onWideChange: (isWide: boolean) => void;
  /** scope is "selection" and nothing is selected: show no plots */
  isSelectionScopeEmpty: boolean;
  /** says which records the plots cover (see `plotScopeSubtitle`) */
  scopeSubtitle: string;
  totalCounts: PromiseHookState<EntityCounts>;
  filteredCounts: PromiseHookState<EntityCounts>;
  toggleStarredVariable: (variable: VariableDescriptor) => void;
  onClose: () => void;
}

/**
 * The right-hand drawer's Plots tab: a stack of saved plots, with one scope
 * control for all of them. Derived variables are made visible to the plots
 * (and so to their pickers and requests) here and nowhere else in the map.
 * The provider wraps only the plot list, so the panel keeps its frame while
 * the derived variables' metadata loads.
 */
export function PlotsPanel(props: Props) {
  const {
    analysisState,
    scope,
    onScopeChange,
    hasSelection,
    timeWindowActive,
    isWide,
    onWideChange,
    onClose,
  } = props;
  const { analysis } = analysisState;

  return (
    <aside
      aria-label="Plots"
      css={{
        width: isWide ? WIDE_WIDTH : NARROW_WIDTH,
        maxWidth: '70vw',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        background: mapUi.panelBackground,
        borderLeft: mapUi.border,
        zIndex: 3,
        minHeight: 0,
      }}
    >
      <PanelHeader
        title="Plots"
        onClose={onClose}
        closeTitle="Hide the plots panel"
        actions={
          <TextButton onClick={() => onWideChange(!isWide)}>
            {isWide ? 'Narrower' : 'Wider'}
          </TextButton>
        }
      />
      <div css={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <PanelSection>
          <PlotScopeControl
            scope={scope}
            onChange={onScopeChange}
            hasSelection={hasSelection}
            timeWindowActive={timeWindowActive}
          />
        </PanelSection>
        {analysis != null && (
          <DerivedVariablesProvider analysis={analysis}>
            <PlotList {...props} />
          </DerivedVariablesProvider>
        )}
      </div>
    </aside>
  );
}

function PlotList({
  analysisState,
  apps,
  geoConfigs,
  plotFilters,
  isSelectionScopeEmpty,
  scopeSubtitle,
  markerOverlay,
  plotOverlays,
  onPlotOverlaysChange,
  plotControlsHidden,
  onPlotControlsHiddenChange,
  plotsCollapsed,
  onPlotsCollapsedChange,
  totalCounts,
  filteredCounts,
  toggleStarredVariable,
}: Props) {
  // the study tree here includes the derived variables (see the provider)
  const entities = useStudyEntities();
  const derivedChoices = useMemo(
    () => derivedOverlayChoices(entities),
    [entities]
  );
  const [isPickingPlot, setIsPickingPlot] = useState(false);
  // only used to list the plot types in the picker; each plot has its own
  const pickerPlugins = useMapPlotPlugins({
    overlayConfig: undefined,
    scopeSubtitle,
  });
  const plots = useMemo(
    () => listMapPlots(analysisState.analysis?.descriptor.computations ?? []),
    [analysisState.analysis?.descriptor.computations]
  );

  return (
    <PanelSection>
      {isSelectionScopeEmpty ? (
        <div css={{ color: mapUi.muted, fontSize: 13 }}>
          Nothing is selected on the map. Select markers, or change what the
          plots cover.
        </div>
      ) : (
        plots.map(({ computation, visualization }) => (
          <MapPlot
            key={visualization.visualizationId}
            computation={computation}
            visualization={visualization}
            analysisState={analysisState}
            apps={apps}
            geoConfigs={geoConfigs}
            filters={plotFilters}
            totalCounts={totalCounts}
            filteredCounts={filteredCounts}
            toggleStarredVariable={toggleStarredVariable}
            scopeSubtitle={scopeSubtitle}
            // a new plot follows the marker variable when the markers have one
            overlaySource={
              plotOverlays?.[visualization.visualizationId] ??
              (markerOverlay.overlayConfig != null
                ? MARKER_OVERLAY_SOURCE
                : NO_OVERLAY_SOURCE)
            }
            onOverlaySourceChange={(source) =>
              onPlotOverlaysChange({
                ...plotOverlays,
                [visualization.visualizationId]: source,
              })
            }
            controlsHidden={
              plotControlsHidden?.[visualization.visualizationId] ?? false
            }
            onControlsHiddenChange={(hidden) =>
              onPlotControlsHiddenChange({
                ...plotControlsHidden,
                [visualization.visualizationId]: hidden,
              })
            }
            isCollapsed={
              plotsCollapsed?.[visualization.visualizationId] ?? false
            }
            onCollapsedChange={(collapsed) =>
              onPlotsCollapsedChange({
                ...plotsCollapsed,
                [visualization.visualizationId]: collapsed,
              })
            }
            markerOverlay={markerOverlay}
            derivedChoices={derivedChoices}
            onRemove={() => {
              analysisState.deleteVisualization(visualization.visualizationId);
              if (plotOverlays?.[visualization.visualizationId] != null) {
                const { [visualization.visualizationId]: _removed, ...rest } =
                  plotOverlays;
                onPlotOverlaysChange(rest);
              }
              if (plotControlsHidden?.[visualization.visualizationId] != null) {
                const { [visualization.visualizationId]: _hidden, ...rest } =
                  plotControlsHidden;
                onPlotControlsHiddenChange(rest);
              }
              if (plotsCollapsed?.[visualization.visualizationId] != null) {
                const { [visualization.visualizationId]: _collapsed, ...rest } =
                  plotsCollapsed;
                onPlotsCollapsedChange(rest);
              }
            }}
          />
        ))
      )}
      {isPickingPlot ? (
        <StartPage
          analysisState={analysisState}
          apps={apps}
          plugins={pickerPlugins}
          onVisualizationCreated={() => setIsPickingPlot(false)}
          showHeading={false}
          tightLayout
          applicationContext={MAP_PLOT_APPLICATION_CONTEXT}
        />
      ) : (
        <TextButton primary onClick={() => setIsPickingPlot(true)}>
          New plot
        </TextButton>
      )}
    </PanelSection>
  );
}
