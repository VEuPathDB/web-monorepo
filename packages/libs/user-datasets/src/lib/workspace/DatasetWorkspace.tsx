import { Loading } from '@veupathdb/wdk-client/lib/Components';
import WdkRoute from '@veupathdb/wdk-client/lib/Core/WdkRoute';
import { ReactElement, ReactNode, useEffect, useMemo, useState } from 'react';
import { Switch, useRouteMatch } from 'react-router-dom';
import { useCurrentUser, useVdiClient } from '../common/hooks';
import { ContextProvider, VdiBundle, WorkspaceContext } from '../common/workspace-context';
import { DataNoun, DatasetWorkspaceConfig } from '../config';
import { resolveVdiBundle } from '../utils';
import { Nullable, Producer } from '../utils/types';
import { ManagementRoutes, ManageOrEditDatasetRoute } from './manage/ManagementViewRoute';
import { TabbedRoutes } from './TabbedRoutes';

import './DatasetWorkspace.scss';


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
          path={mgmtRoutes}
          exact={true}
          requiresLogin={true}
          component={ManageOrEditDatasetRoute}
        />
        <WdkRoute
          requiresLogin={false} // uses custom guest views
          component={TabbedRoutes}
        />
      </Switch>
    </ContextProvider>
  );
};
