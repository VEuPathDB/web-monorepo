import WorkspaceNavigation from '@veupathdb/wdk-client/lib/Components/Workspace/WorkspaceNavigation';
import WdkRoute from '@veupathdb/wdk-client/lib/Core/WdkRoute';
import { WorkspaceNavigationItem } from '@veupathdb/wdk-client/src/Components/Workspace/WorkspaceNavigation';
import { isEmpty } from 'lodash';
import React, { ReactElement, ReactNode } from 'react';
import { Redirect, Switch, useRouteMatch } from 'react-router-dom';
import { DatasetTypeConfig } from '../config';
import { filterAvailableDataTypes, promoteTypeConfig } from '../util';
import { DatasetUploadRoute } from '../workspace/create/DatasetUploadRoute';
import { DatasetList } from '../workspace/list/DatasetList';
import { useWorkspaceContext } from '../workspace/WorkspaceContext';

export interface UserDatasetWorkspaceProps {
  readonly helpTabContents?: ReactNode;
  readonly datasetId?: string;
}

export function UserDatasetsWorkspace(
  props: UserDatasetWorkspaceProps
): ReactElement {
  const { helpTabContents } = props;

  const { url: baseUrl } = useRouteMatch<Record<string, string>>();
  const { vdi, workspaceConfig } = useWorkspaceContext();

  const datasetTypes = workspaceConfig.baseDatasetTypeConfigs
    .map((cdt) => promoteTypeConfig(cdt, vdi.plugins))
    .filter((v) => v !== undefined) as readonly DatasetTypeConfig[];

  const availableDataTypes = filterAvailableDataTypes(
    datasetTypes,
    vdi.plugins
  );
  const allowsUploads = !isEmpty(availableDataTypes);

  const routes: WorkspaceNavigationItem[] = [
    {
      display: 'Manage my datasets',
      route: '',
    },
  ];

  if (allowsUploads) {
    routes.push({
      display: 'New upload',
      route: '/new',
      exact: false,
    });
  }

  if (helpTabContents) {
    routes.push({
      display: 'My datasets help',
      route: '/help',
    });
  }

  return (
    <div>
      <WorkspaceNavigation
        heading={workspaceConfig.workspaceTitle}
        routeBase={baseUrl}
        items={routes}
      />
      <Switch>
        <WdkRoute
          exact
          requiresLogin
          path={baseUrl}
          component={() => <DatasetList hasDirectUpload={allowsUploads} />}
          disclaimerProps={{ toDoWhatMessage: 'To view your datasets' }}
        />
        {helpTabContents && (
          <WdkRoute
            exact
            path={`${baseUrl}/help`}
            requiresLogin={false}
            component={() => <>{helpTabContents}</>}
          />
        )}
        {allowsUploads && (
          <DatasetUploadRoute
            datasetTypes={datasetTypes}
            formConfigs={workspaceConfig.uploadFormConfigurators}
          />
        )}
        <Redirect to={baseUrl} />
      </Switch>
    </div>
  );
}

export default UserDatasetsWorkspace;
