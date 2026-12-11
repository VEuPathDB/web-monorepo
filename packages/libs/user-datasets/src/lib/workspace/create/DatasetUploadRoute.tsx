import WdkRoute from '@veupathdb/wdk-client/lib/Core/WdkRoute';
import { isEmpty } from 'lodash';
import React, { ReactElement } from 'react';
import { useRouteMatch } from 'react-router-dom';
import {
  DatasetFormConfigurators,
  DatasetTypeConfig,
} from '../../Common/Configuration';
import { Tuple } from '../../util';
import { DatasetUploadController } from './DatasetUploadController';

export const UserDatasetRoutes = {
  NewDataset: '/new/:type?',
  ManageDataset: '/:id',
  EditDataset: '/:id/edit',
} as const;

export type DatasetFormRouteProps = {
  readonly datasetTypes: ReadonlyArray<DatasetTypeConfig>;
  readonly formConfigs: DatasetFormConfigurators;
};

export const DatasetUploadRoute = (
  props: DatasetFormRouteProps
): ReactElement => {
  const { url: baseUrl, params: urlParams } =
    useRouteMatch<Record<string, string>>();

  const disclaimerContent = isEmpty(urlParams) ? undefined : (
    <div style={{ width: '100%', paddingBottom: 20 }}>
      <div style={{ paddingBottom: 5, textAlign: 'center' }}>
        Afterwards, you will be taken back to an upload page with these details:
      </div>

      <ul style={{ listStyle: 'none' }}>
        {Object.entries(urlParams).map(newDisclaimerListItem)}
      </ul>
    </div>
  );

  return (
    <WdkRoute
      requiresLogin
      exact
      path={`${baseUrl}${UserDatasetRoutes.NewDataset}`}
      component={() => (
        <DatasetUploadController
          formConfigurators={props.formConfigs}
          availableDataTypes={props.datasetTypes}
        />
      )}
      disclaimerProps={{
        toDoWhatMessage: `To upload your dataset`,
        extraParagraphContent: disclaimerContent,
      }}
    />
  );
};

function newDisclaimerListItem([key, value]: Tuple<
  string,
  string
>): ReactElement {
  return (
    <li
      key={`${key} ${value}`}
      style={{
        paddingBottom: 5,
        maxWidth: '100%',
        overflowX: 'auto',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ fontWeight: 'bold' }}>
        {key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' ') + ': '}
      </span>
      <code style={{ verticalAlign: 'bottom' }}>{value.trim()}</code>
    </li>
  );
}
