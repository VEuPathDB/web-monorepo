import React from 'react';
import { Dispatch } from 'redux';

import { MesaColumn } from '@veupathdb/coreui/lib/components/Mesa/types';
import { projectIdToDisplayName } from '@veupathdb/wdk-client/lib/Utils/ProjectConstants';
import { Link, SaveableTextEditor } from '@veupathdb/wdk-client/lib/Components';
import { Public } from '@material-ui/icons';
import { Tooltip } from '@veupathdb/coreui';

import { DatasetPatchRequest, PatchValueType, VdiServiceConfig } from '../../../vdi';
import { DataNoun } from '../../../Common/Configuration';
import { projectId } from '../../../config';
import { DateTime } from '../../../Components/DateTime';
import { formatFileSize } from '../../../Utils/formatting';
import UserDatasetStatus from '../../../Components/UserDatasetStatus';

import { TableRow } from './TableRow';
import { updateDataset } from '../actions';

export const makeColumns = (
  baseUrl: string,
  dispatch: Dispatch,
  isCommunityEnabled: boolean,
  vdiConfig: VdiServiceConfig,
  dataNoun: DataNoun,
): Array<MesaColumn<TableRow>> => {
  const updateRow = (
    { datasetId }: TableRow,
    key: keyof DatasetPatchRequest,
    value: PatchValueType<DatasetPatchRequest[typeof key]>,
  ) => {
    dispatch(updateDataset(datasetId, { [key]: { value } }));
  };

  const currentProjectName = projectIdToDisplayName(projectId) ?? projectId;

  const columns: Array<MesaColumn<TableRow>> = [
    {
      key: 'name',
      sortable: true,
      name: 'Dataset name',
      helpText:
        'Click a dataset name to open the dataset record and editing interface.',
      renderCell: ({ row }) => {
        return (
          <SaveableTextEditor
            value={row.name}
            multiLine={true}
            rows={2}
            onSave={name => updateRow(row, 'name', name)}
            readOnly={!row.isOwned}
            displayValue={(value: string) => (
              <>
                <Link to={`${baseUrl}/${row.datasetId}`}>{value}</Link>
                <br />
                <span className="faded">({row.datasetId})</span>
              </>
            )}
          />
        );
      },
    },
    {
      key: 'summary',
      name: 'Summary',
      style: { maxWidth: '300px' },
      renderCell: ({ row }) => {
        return (
          <div style={{ display: 'block', maxWidth: '100%' }}>
            <SaveableTextEditor
              rows={Math.max(2, Math.floor(row.summary.length / 22))}
              multiLine={true}
              onSave={value => updateRow(row, 'summary', value)}
              value={row.summary}
              readOnly={!row.isOwned}
            />
          </div>
        );
      },
    },
    {
      key: 'type',
      name: 'Data type',
      helpText: 'The data type classifies the dataset according to the'
        + ' biological characteristics and structure of the data it contains.',
      sortable: true,
      renderCell: ({ row: { type: { category, version } } }) => (
        <span>{category} <span className="faded">({version})</span></span>
      ),
    },
    {
      key: 'installTargets',
      sortable: true,
      name: 'VEuPathDB Resource(s)',
      renderCell: ({ row }) => row.installTargets.join(', '),
    },
    {
      key: 'status',
      className: 'StatusColumn',
      name: 'Status',
      helpText:
        'Indicates the current status of dataset import and installation.',
      style: { textAlign: 'center' },
      renderCell: ({ row }) => (
        <UserDatasetStatus
          baseUrl={baseUrl}
          linkToDataset={true}
          useTooltip={true}
          userDataset={row}
          projectId={projectId}
          displayName={currentProjectName}
          dataNoun={dataNoun}
          vdiConfig={vdiConfig}
        />
      ),
    },
    {
      key: 'ownerName',
      name: 'Uploaded by',
      sortable: true,
      renderCell: ({ row }) => row.isOwned
        ? <span className="faded">{row.ownerName}</span>
        : <span>{row.ownerName}</span>,
    },
    {
      key: 'sharedWith',
      name: 'Shared with',
      helpText:
        'Names of collaborators the owner has explicitly invited to discover, explore, and download this dataset.',
      sortable: true,
      renderCell: ({ row: { sharedWith } }) => sharedWith,
    },
  ];

  if (isCommunityEnabled) {
    columns.push(
      {
        key: 'isPublic',
        name: 'Visibility',
        sortable: true,
        helpText: `Indicates if the ${dataNoun.singular} is visible to the community.`,
        style: { textAlign: 'center' },
        renderCell: () => (
          <Tooltip title={`This ${dataNoun.singular} is visible to the community.`}>
            <Public className="Community-visible" />
          </Tooltip>
        ),
      },
    );
  }

  columns.push(
    {
      key: 'created',
      name: 'Created',
      helpText: 'Date the dataset was first uploaded to VEuPathDB.',
      sortable: true,
      renderCell: ({ row }) => <DateTime datetime={row.created} />,
    },
    {
      key: 'fileCount',
      name: 'File count',
      helpText: 'The number of data files uploaded as part of this dataset.',
      renderCell: ({ row }) => row.fileCount,
    },
    {
      key: 'size',
      name: 'Size',
      helpText: `The dataset size. Users can store up to ${formatFileSize(
        vdiConfig.api.userMaxStorageSize,
      )} of data in their “My Datasets” workspace.`,
      sortable: true,
      renderCell: ({ row }) => formatFileSize(row.size),
    },
  );

  return columns;
};
