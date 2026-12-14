import WdkRoute from '@veupathdb/wdk-client/lib/Core/WdkRoute';
import { isEmpty } from 'lodash';
import React, { CSSProperties, ReactElement, useCallback, useMemo } from 'react';
import { useRouteMatch } from 'react-router-dom';
import { DatasetFormConfigurators, DatasetTypeConfig } from '../../config';
import { Tuple } from '../../utils/types';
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
  { formConfigs, datasetTypes }: DatasetFormRouteProps,
): ReactElement => {
  const { url: baseUrl, params: urlParams } = useRouteMatch<Record<string, string>>();

  const component = useCallback(
    () => (
      <DatasetUploadController formConfigurators={formConfigs} availableDataTypes={datasetTypes} />
    ),
    [formConfigs, datasetTypes]
  );

  const disclaimerContent = useMemo(
    () => isEmpty(urlParams)
      ? undefined
      : (
        <div style={{ width: '100%', paddingBottom: 20 }}>
          <div style={{ paddingBottom: 5, textAlign: 'center' }}>
            Afterwards, you will be taken back to an upload page with these details:
          </div>

          <ul style={{ listStyle: 'none' }}>
            {Object.entries(urlParams).map(newDisclaimerListItem)}
          </ul>
        </div>
      ),
    [urlParams],
  );

  const disclaimer = useMemo(
    () => ({
      toDoWhatMessage: 'To upload your dataset',
      extraParagraphContent: disclaimerContent,
    }),
    [disclaimerContent]
  );

  return (
    <WdkRoute
      exact
      requiresLogin
      component={component}
      disclaimerProps={disclaimer}
      path={`${baseUrl}${UserDatasetRoutes.NewDataset}`}
    />
  );
};

const ListItemStyle: CSSProperties = {
  paddingBottom: 5,
  maxWidth: '100%',
  overflowX: 'auto',
  whiteSpace: 'nowrap',
};

const newDisclaimerListItem = ([key, value]: Tuple<string, string>): ReactElement => (
  <li key={`${key} ${value}`} style={ListItemStyle}>
    <span style={{ fontWeight: 'bold' }}>
      {key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' ') + ': '}
    </span>
      <code style={{ verticalAlign: 'bottom' }}>{value.trim()}</code>
  </li>
);
