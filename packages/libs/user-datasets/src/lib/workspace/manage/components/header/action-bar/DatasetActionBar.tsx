import React from 'react';
import { DeleteButton } from '../../../../../common/components';
import { Runnable } from '../../../../../utils/types';
import { EditDatasetButton } from './EditDatasetButton';
import { GrantAccessButton, GrantAccessButtonProps } from './GrantAccessButton';

export type DatasetActionsProps = {
  readonly userIsOwner: boolean;
  readonly isEditable: boolean;
  readonly tryDeleteDataset: Runnable;
} & GrantAccessButtonProps;

export const DatasetActionBar = ({
  isEditable,
  userIsOwner,
  tryDeleteDataset,
  ...props
}: DatasetActionsProps) => (
  <div className="actions">
    {userIsOwner && <GrantAccessButton {...props} />}
    {isEditable && <EditDatasetButton />}
    {userIsOwner && (
      <DeleteButton buttonText="Delete" onPress={tryDeleteDataset} />
    )}
  </div>
);
