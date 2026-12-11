import React from 'react';
import { ThemedDeleteButton } from '../../../../../Components/ThemedDeleteButton';
import { Runnable } from '../../../../../util';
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
      <ThemedDeleteButton buttonText="Delete" onPress={tryDeleteDataset} />
    )}
  </div>
);
