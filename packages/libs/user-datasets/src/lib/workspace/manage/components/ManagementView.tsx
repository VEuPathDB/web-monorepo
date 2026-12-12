import { DatasetDetails } from '@veupathdb/vdi-client';
import React, { JSXElementConstructor } from 'react';
import { DatasetFileTable } from '../../../common/components/file-table';
import { ManagementViewHeader, ManagementViewHeaderProps } from './header';

export type ManagementViewProps = {
  readonly dataset: DatasetDetails;
  readonly modal?: JSXElementConstructor<any>;
  readonly postfixSections?: JSXElementConstructor<any>;
} & ManagementViewHeaderProps;

export const ManagementView = ({
  dataset,
  modal: Modal,
  postfixSections: Postfix,
  ...props
}: ManagementViewProps): React.ReactElement => {
  return (
    <div className="dataset-management">
      <ManagementViewHeader dataset={dataset} {...props} />
      <DatasetFileTable datasetId={dataset.datasetId} datasetFiles={dataset.files} />
      {Postfix && <Postfix />}
      {Modal && <Modal />}
    </div>
  );
};
