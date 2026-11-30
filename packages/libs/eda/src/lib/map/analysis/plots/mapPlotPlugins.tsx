import { useMemo } from 'react';
import * as t from 'io-ts';
import { BinDefinitions, OverlayConfig } from '../../../core';
import { ComputationPlugin } from '../../../core/components/computations/Types';
import { ZeroConfiguration } from '../../../core/components/computations/ZeroConfiguration';
import { FloatingLayout } from '../../../core/components/layouts/FloatingLayout';
import { FloatingLayoutWithLegend } from './MapPlotLayouts';
import {
  LayoutOptions,
  TitleOptions,
} from '../../../core/components/layouts/types';
import {
  OverlayOptions,
  RequestOptionProps,
  RequestOptions,
} from '../../../core/components/visualizations/options/types';
import { VisualizationPlugin } from '../../../core/components/visualizations/VisualizationPlugin';
import { barplotVisualization } from '../../../core/components/visualizations/implementations/BarplotVisualization';
import { boxplotVisualization } from '../../../core/components/visualizations/implementations/BoxplotVisualization';
import { histogramVisualization } from '../../../core/components/visualizations/implementations/HistogramVisualization';
import { lineplotVisualization } from '../../../core/components/visualizations/implementations/LineplotVisualization';
import { contTableVisualization } from '../../../core/components/visualizations/implementations/MosaicVisualization';
import { scatterplotVisualization } from '../../../core/components/visualizations/implementations/ScatterplotVisualization';
import HistogramTimelineSVG from '../../../core/components/visualizations/implementations/selectorIcons/HistogramTimelineSVG';
import TimeSeriesSVG from '../../../core/components/visualizations/implementations/selectorIcons/TimeSeriesSVG';
import { barplotRequest } from './requests/barplot';
import { boxplotRequest } from './requests/boxplot';
import { histogramRequest } from './requests/histogram';
import { lineplotRequest } from './requests/lineplot';
import { scatterplotRequest } from './requests/scatterplot';

interface Props {
  /**
   * The resolved overlay (see `resolveOverlay`), or undefined for none. It
   * applies to every plot made with these plugins, so each map plot gets its
   * own plugin set.
   */
  overlayConfig: OverlayConfig | undefined;
  /** says which records the plot covers, e.g. "for the visible map area" */
  scopeSubtitle: string;
  overlayHelp?: string;
  /** show the visualisation's own legend (for overlays the map doesn't explain) */
  showLegend?: boolean;
}

type MapPlotOptions = LayoutOptions & OverlayOptions & TitleOptions;

const pluginBasics = {
  configurationComponent: ZeroConfiguration,
  isConfigurationComplete: t.undefined.is,
  createDefaultConfiguration: () => undefined,
};

/**
 * The `standalone-map-*` computation plugins for the map's plots. These
 * endpoints keep the zero-filling and weighting that studies with
 * study-dependent vocabularies need. The overlay is decided by the map, not
 * by the visualisation's own overlay variable.
 */
export function useMapPlotPlugins({
  overlayConfig,
  scopeSubtitle,
  overlayHelp = 'The overlay for this plot is chosen above it.',
  showLegend = false,
}: Props): Record<string, ComputationPlugin> {
  return useMemo(() => {
    function vizWithOptions(
      visualization: VisualizationPlugin<MapPlotOptions>
    ) {
      return visualization.withOptions({
        hideFacetInputs: true, // also enables table-only mode for mosaic
        hideShowMissingnessToggle: true,
        hideOverlayInput: true, // the map's picker chooses the overlay
        layoutComponent: showLegend ? FloatingLayoutWithLegend : FloatingLayout,
        // the visualisation reads the overlay through three accessors
        getOverlayVariable: () => overlayConfig?.overlayVariable,
        getOverlayType: () => overlayConfig?.overlayType,
        getOverlayVocabulary: () => {
          if (overlayConfig == null) return undefined;
          const { overlayValues } = overlayConfig;
          return BinDefinitions.is(overlayValues)
            ? overlayValues.map((bin) => bin.binLabel)
            : overlayValues;
        },
        getOverlayVariableHelp: () => overlayHelp,
        getPlotSubtitle: () => (
          <div style={{ marginTop: 8, fontStyle: 'italic' }}>
            ({scopeSubtitle})
          </div>
        ),
      });
    }

    function vizWithCustomizedGetRequest<
      ConfigType,
      ExtraProps,
      RequestParamsType
    >(
      visualization: VisualizationPlugin<
        MapPlotOptions &
          RequestOptions<ConfigType, ExtraProps, RequestParamsType>
      >,
      requestFunction: (
        props: RequestOptionProps<ConfigType> &
          ExtraProps & { overlayConfig: OverlayConfig | undefined }
      ) => RequestParamsType
    ) {
      return visualization.withOptions({
        getRequestParams: (props) =>
          requestFunction({ ...props, overlayConfig }),
      });
    }

    return {
      'standalone-map-xyrelationships': {
        ...pluginBasics,
        visualizationPlugins: {
          scatterplot: vizWithCustomizedGetRequest(
            vizWithOptions(scatterplotVisualization),
            scatterplotRequest
          ),
          lineplot: vizWithCustomizedGetRequest(
            vizWithOptions(lineplotVisualization),
            lineplotRequest
          ),
          timeseries: vizWithCustomizedGetRequest(
            vizWithOptions(
              lineplotVisualization
                .withOptions({ showMarginalHistogram: true })
                .withSelectorIcon(TimeSeriesSVG)
            ),
            lineplotRequest
          ),
        },
      },
      'standalone-map-distributions': {
        ...pluginBasics,
        visualizationPlugins: {
          histogram: vizWithCustomizedGetRequest(
            vizWithOptions(histogramVisualization),
            histogramRequest
          ),
          timeline: vizWithCustomizedGetRequest(
            vizWithOptions(
              histogramVisualization.withSelectorIcon(HistogramTimelineSVG)
            ),
            histogramRequest
          ),
          boxplot: vizWithCustomizedGetRequest(
            vizWithOptions(boxplotVisualization),
            boxplotRequest
          ),
        },
      },
      'standalone-map-countsandproportions': {
        ...pluginBasics,
        visualizationPlugins: {
          conttable: vizWithOptions(contTableVisualization),
          barplot: vizWithCustomizedGetRequest(
            vizWithOptions(barplotVisualization),
            barplotRequest
          ),
        },
      },
    };
  }, [overlayConfig, scopeSubtitle, overlayHelp, showLegend]);
}
