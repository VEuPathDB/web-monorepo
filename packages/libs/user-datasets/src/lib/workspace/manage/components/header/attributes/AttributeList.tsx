import { DatasetDetails } from '@veupathdb/vdi-client';
import { Question } from '@veupathdb/wdk-client/lib/Utils/WdkModel';
import React, { ReactElement } from 'react';
import { useWorkspaceContext } from '../../../../../common/workspace-context';
import { Possible } from '../../../../../utils/types';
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
  readonly dataset: DatasetDetails;

  readonly includeDatasetName: boolean;
  readonly isInstalled: boolean;
  readonly userIsOwner: boolean;

  readonly questions: Possible<ReadonlyArray<Question>>;
};

export const AttributeList = ({
  dataset,
  includeDatasetName,
  isInstalled,
  questions,
  userIsOwner,
}: AttributeListProps): ReactElement => {
  const { dataNoun, managementViewTitle, vdi } = useWorkspaceContext();

  return (
    <dl className="attribute-list">
      {includeDatasetName && (
        <DatasetName datasetName={dataset.name} attributeLabel={managementViewTitle} />
      )}

      <UnifiedStatus dataset={dataset} dataNoun={dataNoun.singular} vdiMetadata={vdi} />
      <EdaLinkout dataset={dataset} />
      <AvailableSearches dataset={dataset} questions={questions} />
      <ViewLink dataset={dataset} isInstalled={isInstalled} />
      <DatasetUploader user={dataset.owner} isOwner={userIsOwner} />
      <Visibility dataset={dataset} />
      <SiteSearchStatus visibility={dataset.visibility} />
      <ShareList dataset={dataset} userIsOwner={userIsOwner} />
      <DatasetSummary dataset={dataset} />
      <DatasetDescription description={dataset.description} />
      <CreationTimestamp created={dataset.created} />
      <DatasetSize dataset={dataset} />
      <DatasetId datasetId={dataset.datasetId} />
      <DatasetType dataset={dataset} />
    </dl>
  );
};
