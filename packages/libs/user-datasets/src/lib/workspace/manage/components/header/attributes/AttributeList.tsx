import { DatasetId as UdId } from '@veupathdb/vdi-client';
import { Question } from '@veupathdb/wdk-client/lib/Utils/WdkModel';
import React, { ReactElement } from 'react';
import { Possible } from 'ud-utils/types';
import { AvailableSearches } from './AvailableSearches';
import { CreationTimestamp } from './CreationTimestamp';
import { DatasetDescription } from './DatasetDescription';
import { DatasetId } from './DatasetId';
import { DatasetName } from './DatasetName';
import { DatasetSize } from './DatasetSize';
import { DatasetSummary } from './DatasetSummary';
import { DatasetType } from './DatasetType';
import { DatasetUploader } from './DatasetUploader';
import { EdaLinkout } from './EdaLinkout';
import { UnifiedStatus } from './MergedStatus';
import { ShareList } from './ShareList';
import { SiteSearchStatus } from './SiteSearchStatus';
import { ViewLink } from './ViewLink';
import { Visibility } from './Visibility';

export type AttributeListProps = {
  readonly datasetId: UdId;
  readonly includeDatasetName: boolean;
  readonly isInstalled: boolean;
  readonly userIsOwner: boolean;

  readonly questions: Possible<ReadonlyArray<Question>>;
};

export const AttributeList = ({
  datasetId,
  includeDatasetName,
  isInstalled,
  questions,
  userIsOwner,
}: AttributeListProps): ReactElement => {
  return (
    <dl className="attribute-list">
      {includeDatasetName && <DatasetName />}

      <UnifiedStatus />
      <EdaLinkout />
      <AvailableSearches datasetId={datasetId} questions={questions} />
      <ViewLink datasetId={datasetId} isInstalled={isInstalled} />
      <DatasetUploader isOwner={userIsOwner} />
      <Visibility />
      <SiteSearchStatus />
      <ShareList userIsOwner={userIsOwner} />
      <DatasetSummary />
      <DatasetDescription />
      <CreationTimestamp />
      <DatasetSize />
      <DatasetId datasetId={datasetId} />
      <DatasetType />
    </dl>
  );
};
