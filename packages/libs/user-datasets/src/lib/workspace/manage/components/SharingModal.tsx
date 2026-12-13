import { DatasetDetails, DatasetId, WdkUserId } from '@veupathdb/vdi-client';
import React, { ReactElement, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { UserDatasetSharingModal } from '../../../common/components';
import { useWorkspaceContext } from '../../../common/workspace-context';
import { BiConsumer, Runnable } from '../../../utils/types';
import { useShareState } from '../../list/hooks';
import { shareDataset, unshareDataset } from '../actions/share-dataset';

export type Props = {
  readonly onClose: Runnable;
  readonly dataset: DatasetDetails;
};

/**
 * Ugly wrapper around the user dataset sharing modal class component to provide
 * values from hooks.
 */
export const DatasetSharingModalWrapper = ({ dataset, onClose }: Props): ReactElement => {
  const { user, dataNoun } = useWorkspaceContext();
  const state = useShareState();
  const dispatch = useDispatch();

  const shareFn = useCallback<BiConsumer<ReadonlyArray<DatasetId>, ReadonlyArray<WdkUserId>>>(
    ([datasetId], recipients) => dispatch(shareDataset(datasetId, recipients)),
    [dispatch],
  );

  const unshareFn = useCallback<BiConsumer<DatasetId, WdkUserId>>(
    (datasetId, recipient) => dispatch(unshareDataset(datasetId, recipient)),
    [dispatch],
  );

  return (
    <UserDatasetSharingModal
      context="datasetDetails"
      dataset={dataset}
      dataNoun={dataNoun}
      onClose={onClose}
      shareState={state}
      shareUserDatasets={shareFn}
      unshareUserDataset={unshareFn}
      user={user!}
    />
  );
};
