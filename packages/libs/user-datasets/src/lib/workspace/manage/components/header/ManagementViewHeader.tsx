import React from 'react';
import { DatasetActionBar, DatasetActionsProps } from './action-bar';
import { AllDatasetsLink } from './AllDatasetsLink';
import { AttributeList, AttributeListProps } from './attributes';

export type ManagementViewHeaderProps = {
  readonly includeAllLink: boolean;
} & AttributeListProps &
  DatasetActionsProps;

export const ManagementViewHeader = (props: ManagementViewHeaderProps) => (
  <section id="dataset-header">
    {props.includeAllLink && <AllDatasetsLink />}
    <div className="header">
      <AttributeList
        dataset={props.dataset}
        includeDatasetName={props.includeDatasetName}
        isInstalled={props.isInstalled}
        questions={props.questions}
        userIsOwner={props.userIsOwner}
      />
      <DatasetActionBar
        userIsOwner={props.userIsOwner}
        isEditable={props.isEditable}
        tryDeleteDataset={props.tryDeleteDataset}
        openPromotionModal={props.openPromotionModal}
        openSharingModal={props.openSharingModal}
        promotability={props.promotability}
      />
    </div>
  </section>
);
