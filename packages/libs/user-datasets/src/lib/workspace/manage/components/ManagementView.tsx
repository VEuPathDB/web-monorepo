import { DatasetId, FileIndex, VdiClient } from '@veupathdb/vdi-client';
import React, { JSXElementConstructor, ReactElement } from 'react';
import { DatasetFileTable } from 'ud-common/components/file-table';
import { AllDatasetsLink, AttributeList, AttributeListProps, DatasetActionBar, DatasetActionBarProps } from './header';

export type Props = {
    readonly datasetFiles: FileIndex;
    readonly datasetId: DatasetId;
    readonly includeAllLink: boolean;
    readonly postfixSections?: JSXElementConstructor<any>;
    readonly vdi: VdiClient;
  }
  & AttributeListProps
  & DatasetActionBarProps;

export const ManagementView = ({
  datasetFiles,
  datasetId,
  includeAllLink,
  includeDatasetName,
  isEditable,
  isInstalled,
  openPromotionModal,
  openSharingModal,
  postfixSections: Postfix,
  promotability,
  questions,
  tryDeleteDataset,
  userIsOwner,
  vdi,
}: Props): ReactElement => (
  <div className="dataset-management">
    <section id="dataset-header">
      {includeAllLink && <AllDatasetsLink />}

      <div className="header">
        <AttributeList
          datasetId={datasetId}
          includeDatasetName={includeDatasetName}
          isInstalled={isInstalled}
          questions={questions}
          userIsOwner={userIsOwner}
        />

        <DatasetActionBar
          userIsOwner={userIsOwner}
          isEditable={isEditable}
          tryDeleteDataset={tryDeleteDataset}
          openPromotionModal={openPromotionModal}
          openSharingModal={openSharingModal}
          promotability={promotability}
        />
      </div>
    </section>

    <DatasetFileTable
      datasetId={datasetId}
      datasetFiles={datasetFiles}
      vdi={vdi}
    />

    {Postfix && <Postfix />}
  </div>
);
