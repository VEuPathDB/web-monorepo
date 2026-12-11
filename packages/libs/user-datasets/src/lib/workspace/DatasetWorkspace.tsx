import { Loading } from '@veupathdb/wdk-client/lib/Components';
import WdkRoute from '@veupathdb/wdk-client/lib/Core/WdkRoute';
import { ReactElement, ReactNode, useEffect, useMemo, useState } from 'react';
import { Switch, useRouteMatch } from 'react-router-dom';
import { ContextProvider, VdiBundle, WorkspaceContext } from '../common/context';
import { useVdiClient } from '../common/hooks';
import { DataNoun, DatasetWorkspaceConfig } from '../config';
import { useCurrentUser } from '../Hooks/global-state';
import { Nullable, Producer, resolveVdiBundle } from '../utils';
import { ManagementRoutes, ManageOrEditDatasetRoute } from './manage/ManagementViewRoute';
import { TabbedRoutes } from './TabbedRoutes';

export type Props = {
  /**
   * Overall user datasets workspace title.
   */
  readonly workspaceTitle: string;

  readonly managementViewTitle: string;

  readonly dataNoun: DataNoun;

  readonly communityDatasetsEnabled: boolean;

  readonly helpTabContents?: Producer<ReactNode>;

  readonly config: DatasetWorkspaceConfig;
};

export const DatasetWorkspace = ({
  workspaceTitle,
  managementViewTitle,
  dataNoun,
  communityDatasetsEnabled,
  helpTabContents,
  config
}: Props): ReactElement => {
  const { path } = useRouteMatch();
  const user = useCurrentUser();
  const vdiClient = useVdiClient();

  const [vdiBundle, setVdiBundle] = useState<VdiBundle>();

  useEffect(() => {
    if (vdiClient != null && vdiBundle == null)
      resolveVdiBundle(vdiClient).then(setVdiBundle);
  }, [vdiClient, vdiBundle, setVdiBundle]);

  const helpRoute = `${path}/help`;

  const context = useMemo<Nullable<WorkspaceContext>>(
    () => user != null && vdiBundle != null
      ? {
        communityDatasetsEnabled,
        dataNoun,
        helpRoute,
        helpTabContents,
        managementViewTitle,
        user: user,
        vdi: vdiBundle,
        workspaceConfig: config,
        workspaceTitle,
      }
      : null,
    [config, communityDatasetsEnabled, dataNoun, helpRoute, helpTabContents, managementViewTitle, user, vdiBundle, workspaceTitle]
  );

  // routes that show the workspace navigation tab bar
  const navBarRoutes = useMemo(
    () => [helpRoute, `${path}/new`],
    [helpRoute, path]
  );

  // routes that are part of single-dataset management (no navbar)
  const mgmtRoutes = useMemo(
    () => ManagementRoutes.map((it) => path + it),
    [path]
  );

  if (!context) {
    return <Loading />;
  }

  return (
    <ContextProvider value={context}>
      <Switch>
        <WdkRoute
          path={navBarRoutes}
          requiresLogin={false} // uses custom guest views
          component={TabbedRoutes}
        />
        <WdkRoute
          path={mgmtRoutes}
          exact={true}
          requiresLogin={true}
          component={ManageOrEditDatasetRoute}
        />
      </Switch>
    </ContextProvider>
  );
};
