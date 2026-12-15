import { DatasetId, FileIndex, VdiClient } from '@veupathdb/vdi-client';
import React, { JSXElementConstructor, ReactElement } from 'react';
import { DatasetFileTable } from 'ud-common/components/file-table';
import { ManagementViewHeader, ManagementViewHeaderProps } from './header';

export type Props = {
  readonly datasetId: DatasetId;
  readonly datasetFiles: FileIndex;
  readonly vdi: VdiClient;
  readonly postfixSections?: JSXElementConstructor<any>;
}
  & ManagementViewHeaderProps;

export const ManagementView = ({
  postfixSections: Postfix,
  datasetId,
  datasetFiles,
  vdi,
  ...props
}: Props): ReactElement => (
  <div className="dataset-management">
    <ManagementViewHeader {...props} />

    <DatasetFileTable
      datasetId={datasetId}
      datasetFiles={datasetFiles}
      vdi={vdi}
    />

    {Postfix && <Postfix />}
  </div>
);
