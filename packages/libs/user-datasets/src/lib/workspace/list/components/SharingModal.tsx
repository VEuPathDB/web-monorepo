import { ReactElement, useCallback } from 'react';
import { User } from '@veupathdb/wdk-client/lib/Utils/WdkUser';
import { useDispatch } from 'react-redux';

import { Consumer, Runnable } from '../../../Utils';
import { DataNoun } from '../../../Common/Configuration';
import {
  SharableDataset,
  ShareCallback,
  UnshareCallback,
  UserDatasetSharingModal,
} from '../../../Components/Sharing/UserDatasetSharingModal';

import { useShareState } from '../hooks';
import { Share } from '../actions';

export type SharingModalProps<T extends SharableDataset> = {
  readonly closeSharingModal: Runnable;
  readonly dataNoun: DataNoun;
  readonly onDeselectRow: Consumer<T>;
  readonly selectedDatasets: ReadonlyArray<T>;
  readonly user: User;
};

export const SharingModal = <T extends SharableDataset>({
  closeSharingModal,
  dataNoun,
  onDeselectRow,
  selectedDatasets,
  user,
}: SharingModalProps<T>): ReactElement => {
  const state = useShareState();

  const dispatch = useDispatch();

  const shareDatasets: ShareCallback = useCallback(
    (datasets, recipients) => {
      dispatch(Share.shareDatasets(datasets, recipients));
    },
    [dispatch],
  );

  const unshareDataset: UnshareCallback = useCallback(
    (datasetId, recipientId) => {
      dispatch(Share.unshareDataset(datasetId, recipientId));
    },
    [dispatch],
  );

  return (
    <UserDatasetSharingModal
      user={user}
      datasets={selectedDatasets}
      deselectDataset={onDeselectRow}
      shareUserDatasets={shareDatasets}
      context="datasetsList"
      unshareUserDataset={unshareDataset}
      onClose={closeSharingModal}
      dataNoun={dataNoun}
      sharingDatasetPending={state.status === Share.Status.Pending}
      shareSuccessful={
        state.status === Share.Status.NotStarted
          ? undefined
          : state.status === Share.Status.Success
      }
      shareError={
        state.status === Share.Status.Error
          ? new Error(state.messages.join(', '))
          : undefined
      }
    />
  );
};
