import { useCallback, useEffect, useMemo } from 'react';
import { Route, Switch, Redirect, useHistory } from 'react-router';
import { Link, useLocation, useRouteMatch } from 'react-router-dom';
import { AnalysisState, useDataClient } from '../core';
import { ComputationInstance } from '../core/components/computations/ComputationInstance';
import { plugins } from '../core/components/computations/plugins';
import { StartPage } from '../core/components/computations/StartPage';
import { PromiseResult } from '../core/components/Promise';
import { EntityCounts } from '../core/hooks/entityCounts';
import { PromiseHookState, usePromise } from '../core/hooks/promise';
import { GeoConfig } from '../core/types/geoConfig';
import { useNonNullableContext } from '@veupathdb/wdk-client/lib/Hooks/NonNullableContext';
import { WdkDependenciesContext } from '@veupathdb/wdk-client/lib/Hooks/WdkDependenciesEffect';
import { FilledButton } from '@veupathdb/coreui/lib/components/buttons';
import AddIcon from '@material-ui/icons/Add';
import { Computation } from '../core/types/visualization';
import Path from 'path';
import { createComputation } from '../core/components/computations/Utils';
import { Loading } from '@veupathdb/wdk-client/lib/Components';
import { MapPlotsNotice } from './MapPlotsNotice';

export interface Props {
  analysisState: AnalysisState;
  totalCounts: PromiseHookState<EntityCounts>;
  filteredCounts: PromiseHookState<EntityCounts>;
  geoConfigs: GeoConfig[];
  singleAppMode?: string;
  /** link to this analysis's map, if it has one */
  mapLink?: string;
}

type GroupedAppsArray = [string, Computation[]][];

function hasComputationOfType(computations: Computation[], type: string) {
  return computations.some((c) => c.descriptor.type === type);
}

/**
 * Handles delegating to a UI component based on the route.
 */
export function ComputationRoute(props: Props) {
  const { analysisState, singleAppMode } = props;
  const { url } = useRouteMatch();
  const { pathname } = useLocation();
  const dataClient = useDataClient();
  const { wdkService } = useNonNullableContext(WdkDependenciesContext);

  const promiseState = usePromise(
    useCallback(async () => {
      let { apps } = await dataClient.getApps();

      const { projectId } = await wdkService.getConfig();
      apps = apps.filter((app) => app.projects.includes(projectId));

      if (singleAppMode) {
        apps = apps.filter((app) => app.name === singleAppMode);
      }

      if (apps == null || !apps.length)
        throw new Error('Could not find any computation app.');

      return apps;
    }, [dataClient, wdkService, singleAppMode])
  );

  /*  
    Callback creates an object that will group apps by type, then returns an array 
    for each type as [appType, computation]. This allows me to map over each appType
    and its corresponding computations.
    Lots of room to improve this approach.
  */
  const appsGroupedByType: GroupedAppsArray = useMemo(() => {
    if (!analysisState.analysis?.descriptor.computations.length) return [];
    const groupingObject: any = {};
    for (const computation of analysisState.analysis?.descriptor.computations) {
      const key = computation.descriptor.type;
      if (!(key in groupingObject)) {
        groupingObject[key] = [computation];
      } else {
        groupingObject[key] = groupingObject[key].concat(computation);
      }
    }
    return Object.entries(groupingObject);
  }, [analysisState]);

  // In single app mode the analysis needs a computation of that app. Adding
  // one doesn't save a new analysis: just opening the page shouldn't.
  const { analysis, setComputations } = analysisState;
  const singleAppComputationMissing =
    singleAppMode != null &&
    analysis != null &&
    !hasComputationOfType(analysis.descriptor.computations, singleAppMode);
  useEffect(() => {
    if (!singleAppComputationMissing || singleAppMode == null) return;
    setComputations(
      (computations) =>
        // the check again, so a repeat run adds nothing
        hasComputationOfType(computations, singleAppMode)
          ? computations
          : computations.concat(
              createComputation(
                singleAppMode,
                undefined,
                computations,
                [],
                singleAppMode === 'pass' ? 'pass-through' : singleAppMode
              )
            ),
      false
    );
  }, [singleAppComputationMissing, singleAppMode, setComputations]);

  const history = useHistory();
  const onVisualizationCreated = useCallback(
    (visualizationId: string, computationId: string) => {
      history.push(
        Path.resolve(
          history.location.pathname,
          '..',
          computationId,
          visualizationId
        )
      );
    },
    [history]
  );

  return (
    <PromiseResult state={promiseState}>
      {(apps) => {
        if (singleAppMode) {
          if (analysisState.analysis == null) return;

          // Find an existing computation whose type is the value of `singleAppMode`
          const singleAppComputation =
            analysisState.analysis.descriptor.computations.find(
              (c) => c.descriptor.type === singleAppMode
            );

          // added by the effect above
          if (singleAppComputation == null) return <Loading />;

          // Note: the pass app's id will be 'pass-through' for backwards compatability
          const singleAppComputationId = singleAppComputation.computationId;

          const plugin = apps[0] && plugins[apps[0].name];
          if (apps[0] == null || plugin == null)
            return <div>Cannot find app!</div>;
          // the notice belongs on the list of visualizations, not on one of them
          const isListPage = pathname.replace(/\/$/, '') === url;
          return (
            <>
              {isListPage && (
                <MapPlotsNotice
                  computations={analysisState.analysis.descriptor.computations}
                  mapLink={props.mapLink}
                />
              )}
              <ComputationInstance
                {...props}
                baseUrl={url}
                computationId={singleAppComputationId}
                computationAppOverview={apps[0]}
                visualizationPlugins={plugin.visualizationPlugins}
                isSingleAppMode={!!singleAppMode}
              />
            </>
          );
        } else {
          return (
            <Switch>
              <Route exact path={`${url}`}>
                <div>
                  <div style={{ width: 'max-content' }}>
                    <Link to={`${url}/new`}>
                      <FilledButton
                        text="New visualization"
                        onPress={() => null}
                        textTransform="none"
                        themeRole="primary"
                        icon={AddIcon}
                        styleOverrides={{
                          container: { margin: '15px 0' },
                        }}
                      />
                    </Link>
                  </div>
                  <MapPlotsNotice
                    computations={
                      analysisState.analysis?.descriptor.computations ?? []
                    }
                    mapLink={props.mapLink}
                  />
                  {
                    /* 
                      Here we're mapping over the grouped apps such that the computation instances are
                      also grouped together within the appType
                    */
                    appsGroupedByType.map((appType) => {
                      const app = apps.find((app) => app.name === appType[0]);
                      const appName = (
                        <h4 style={{ paddingBottom: 0 }}>{app?.displayName}</h4>
                      );
                      const plugin = app && plugins[app.name];
                      return (
                        plugin && (
                          <>
                            {appName}
                            {appType[1].map((c) => {
                              return (
                                <ComputationInstance
                                  {...props}
                                  computationId={c.computationId}
                                  computationAppOverview={app}
                                  visualizationPlugins={
                                    plugin.visualizationPlugins
                                  }
                                  baseUrl={url}
                                  isSingleAppMode={!!singleAppMode}
                                />
                              );
                            })}
                          </>
                        )
                      );
                    })
                  }
                </div>
              </Route>
              <Route exact path={`${url}/new`}>
                <StartPage
                  apps={apps}
                  plugins={plugins}
                  onVisualizationCreated={onVisualizationCreated}
                  {...props}
                />
              </Route>
              <Route
                path={`${url}/:computationId/:visualizationId`}
                render={(routeProps) => (
                  <Redirect
                    to={`${url}/${routeProps.match.params.visualizationId}`}
                  />
                )}
              />
              <Route
                path={`${url}/:visualizationId`}
                render={(routeProps) => {
                  const result =
                    props.analysisState.getVisualizationAndComputation(
                      routeProps.match.params.visualizationId
                    );
                  if (result == null) {
                    return <div>Cannot find visualization!</div>;
                  }

                  const { computation } = result;
                  const app = apps.find(
                    (app) => app.name === computation.descriptor.type
                  );
                  const plugin = app && plugins[app.name];
                  if (app == null || plugin == null)
                    return <div>Cannot find app!</div>;
                  return (
                    <ComputationInstance
                      {...props}
                      computationId={computation.computationId}
                      computationAppOverview={app}
                      visualizationPlugins={plugin.visualizationPlugins}
                      baseUrl={url}
                      isSingleAppMode={!!singleAppMode}
                    />
                  );
                }}
              />
            </Switch>
          );
        }
      }}
    </PromiseResult>
  );
}
