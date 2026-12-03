import { useEffect, useMemo, useRef } from 'react';
import { isEqual } from 'lodash';
import {
  ExpandLess,
  ExpandMore,
  DeleteOutline,
  Tune,
} from '@material-ui/icons';
import { AnalysisState, OverlayConfig, PromiseHookState } from '../../../core';
import { FullScreenVisualization } from '../../../core/components/visualizations/VisualizationsContainer';
import { EntityCounts } from '../../../core/hooks/entityCounts';
import { Filter } from '../../../core/types/filter';
import { GeoConfig } from '../../../core/types/geoConfig';
import { VariableDescriptor } from '../../../core/types/variable';
import { ComputationAppOverview } from '../../../core/types/visualization';
import { useStudyEntities } from '../../../core/hooks/workspace';
import { useElementWidth } from '../layout/useElementWidth';
import { IconButton, mapUi } from '../layout/ui';
import { MapPlotEntry } from './mapPlotList';
import { OverlayPicker } from './OverlayPicker';
import {
  DerivedOverlayChoice,
  PlotOverlaySource,
  resolveOverlay,
} from './plotOverlay';
import { useMapPlotPlugins } from './mapPlotPlugins';
import { incompatibleOverlayVariables } from './overlayCompatibility';

const CARD_PADDING = 8;
const MIN_PLOT_WIDTH = 300;

/** a chart that fits the card, with no left margin (to line up with the picker) */
function plotContainerStyles(cardWidth: number) {
  if (cardWidth === 0) return { marginLeft: 0 };
  const width = Math.max(
    MIN_PLOT_WIDTH,
    Math.floor(cardWidth) - 2 * CARD_PADDING
  );
  return {
    marginLeft: 0,
    width,
    height: Math.min(450, Math.round(width * 0.6)),
  };
}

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
  /** hide the plot's inputs and plot controls, leaving the chart */
  controlsHidden: boolean;
  onControlsHiddenChange: (hidden: boolean) => void;
  /** is the plot collapsed to its header? */
  isCollapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  overlaySource: PlotOverlaySource;
  onOverlaySourceChange: (source: PlotOverlaySource) => void;
  /** the map's marker overlay, which a plot can follow (live) */
  markerOverlay: { overlayConfig?: OverlayConfig; variableName?: string };
  derivedChoices: DerivedOverlayChoice[];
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
  controlsHidden,
  onControlsHiddenChange,
  isCollapsed,
  onCollapsedChange,
  overlaySource,
  onOverlaySourceChange,
  markerOverlay,
  derivedChoices,
  onRemove,
}: Props) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const bodyWidth = useElementWidth(bodyRef, String(isCollapsed));
  const plotContainerStyleOverrides = useMemo(
    () => plotContainerStyles(bodyWidth),
    [bodyWidth]
  );
  // the study tree here includes the derived variables (see PlotsPanel)
  const entities = useStudyEntities();
  const app = apps.find(({ name }) => name === computation.descriptor.type);
  const overview = app?.visualizations.find(
    ({ name }) => name === visualization.descriptor.type
  );
  // offer only overlays the plot can use with its other variables
  const incompatible = useMemo(
    () =>
      incompatibleOverlayVariables(
        visualization.descriptor.configuration,
        entities,
        overview?.dataElementConstraints,
        overview?.dataElementDependencyOrder
      ),
    [visualization.descriptor.configuration, entities, overview]
  );
  // memoized: a derived overlay is a new object each time, and the plugins
  // are rebuilt whenever the overlay config changes
  const { overlayConfig, note } = useMemo(
    () =>
      resolveOverlay(
        overlaySource,
        markerOverlay.overlayConfig,
        derivedChoices,
        incompatible
      ),
    [overlaySource, markerOverlay.overlayConfig, derivedChoices, incompatible]
  );
  const overlayHelp = useMemo(() => {
    switch (overlaySource.kind) {
      case 'marker':
        return markerOverlay.variableName != null
          ? `The map's marker variable, ${markerOverlay.variableName}. Change it in the map settings.`
          : 'The map markers have no variable to color by.';
      case 'derived':
        return 'The variable chosen above this plot.';
      case 'none':
        return 'Choose one above this plot.';
    }
  }, [overlaySource.kind, markerOverlay.variableName]);
  const plugins = useMapPlotPlugins({
    overlayConfig,
    scopeSubtitle,
    overlayHelp,
    // a derived variable's colors are explained nowhere else on the map
    showLegend: overlaySource.kind === 'derived',
  });

  // The visualization only uses a provided overlay variable when its own
  // configuration has the variable set (its "None | variable" radio). The
  // map's picker is the control here, so keep the two in step whenever the
  // chosen overlay's variable changes.
  const overlayVariable = overlayConfig?.overlayVariable;
  const { updateVisualization } = analysisState;
  useEffect(() => {
    const { overlayVariable: current } = visualization.descriptor
      .configuration as { overlayVariable?: VariableDescriptor };
    if (isEqual(current, overlayVariable)) return;
    updateVisualization({
      ...visualization,
      descriptor: {
        ...visualization.descriptor,
        configuration: {
          ...(visualization.descriptor.configuration as object),
          overlayVariable,
        },
      },
    });
    // only when the chosen variable changes: the radio can then turn it off
    // for this plot without being switched back on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overlayVariable]);
  const computationPlugin = plugins[computation.descriptor.type];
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
          title={controlsHidden ? 'Show controls' : 'Hide controls'}
          active={!controlsHidden}
          onClick={() => onControlsHiddenChange(!controlsHidden)}
        >
          <Tune />
        </IconButton>
        <IconButton
          title={isCollapsed ? 'Show this plot' : 'Collapse this plot'}
          onClick={() => onCollapsedChange(!isCollapsed)}
        >
          {isCollapsed ? <ExpandMore /> : <ExpandLess />}
        </IconButton>
        <IconButton title="Remove this plot" onClick={onRemove}>
          <DeleteOutline />
        </IconButton>
      </header>
      {!isCollapsed && app != null && computationPlugin != null && (
        <div
          ref={bodyRef}
          // scrolls sideways only when the plot's controls are wider than the card
          css={{ padding: CARD_PADDING, overflowX: 'auto' }}
        >
          <div css={{ marginBottom: 8 }}>
            <OverlayPicker
              source={overlaySource}
              onChange={onOverlaySourceChange}
              markerVariableName={
                markerOverlay.overlayConfig != null
                  ? markerOverlay.variableName
                  : undefined
              }
              markerVariable={markerOverlay.overlayConfig?.overlayVariable}
              derived={derivedChoices}
              incompatible={incompatible}
            />
            {note != null && (
              <div css={{ color: mapUi.muted, fontSize: 12, marginTop: 4 }}>
                {note}
              </div>
            )}
          </div>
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
            hideInputsAndControls={controlsHidden}
            // fits the card, and lines up with the picker and legend
            plotContainerStyleOverrides={plotContainerStyleOverrides}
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
