import React from 'react';
import { DeleteButton } from 'ud-common/components';
import { Runnable } from 'ud-utils/types';
import { EditDatasetButton } from './EditDatasetButton';
import { GrantAccessButton, GrantAccessButtonProps } from './GrantAccessButton';

export type Props = {
  readonly userIsOwner: boolean;
  readonly isEditable: boolean;
  readonly tryDeleteDataset: Runnable;
} & GrantAccessButtonProps;

export const DatasetActionBar = ({
  isEditable,
  openSharingModal,
  openPromotionModal,
  promotability,
  userIsOwner,
  tryDeleteDataset,
}: Props) => (
  <div className="actions">
    {userIsOwner && (
      <GrantAccessButton
        promotability={promotability}
        openPromotionModal={openPromotionModal}
        openSharingModal={openSharingModal}
      />
    )}

    {isEditable && <EditDatasetButton />}

    {userIsOwner && (
      <DeleteButton
        buttonText="Delete"
        onPress={tryDeleteDataset}
      />
    )}
  </div>
);
