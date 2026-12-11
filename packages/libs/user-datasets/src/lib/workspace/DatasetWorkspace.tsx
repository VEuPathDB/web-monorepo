import { VdiClient } from '@veupathdb/vdi-client';
import { Loading } from '@veupathdb/wdk-client/lib/Components';
import WdkRoute from '@veupathdb/wdk-client/lib/Core/WdkRoute';
import { ReactElement, useEffect, useMemo, useState } from 'react';
import { Switch, useRouteMatch } from 'react-router-dom';
import { DatasetWorkspaceConfig } from '../config';
import { useCurrentUser } from '../Hooks/global-state';
import { useVdiClient } from '../Hooks/useVdiClient';
import { Nullable } from '../util';
import { successOrThrow } from '../vdi';
import {
  ManagementRoutes,
  ManageOrEditDatasetRoute,
} from './manage/ManagementViewRoute';
import {
  VdiBundle,
  WorkspaceContext,
  WorkspaceContextProvider,
} from './WorkspaceContext';

export type DatasetWorkspaceProps = {
  readonly config: DatasetWorkspaceConfig;
};

const DatasetWorkspace = ({ config }: DatasetWorkspaceProps): ReactElement => {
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
    () =>
      user != null && vdiBundle != null
        ? {
            user: user,
            vdi: vdiBundle,
            workspaceConfig: config,
            helpRoute,
          }
        : null,
    [helpRoute, user, vdiBundle, config]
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
    <WorkspaceContextProvider value={context}>
      <Switch>
        <WdkRoute
          path={navBarRoutes}
          requiresLogin={false} // uses custom guest views
          component={UserDatasetsWorkspaceRoute}
        />
        <WdkRoute
          path={mgmtRoutes}
          exact={true}
          requiresLogin={true}
          component={ManageOrEditDatasetRoute}
        />
      </Switch>
    </WorkspaceContextProvider>
  );
};

export default DatasetWorkspace;

const resolveVdiBundle = async (vdi: VdiClient): Promise<VdiBundle> => {
  return {
    client: vdi,
    serviceInfo: successOrThrow(await vdi.getServiceInformation()),
    plugins: successOrThrow(await vdi.getPluginList()),
  };
};
