import { User } from '@veupathdb/wdk-client/lib/Utils/WdkUser';
import { ReactElement, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import {
  SharableDataset,
  ShareCallback,
  UnshareCallback,
  UserDatasetSharingModal,
} from '../../../common/components';
import { DataNoun } from '../../../Common/Configuration';
import { Consumer, Runnable } from '../../../util';
import { Share, Update } from '../actions';
import { useShareState } from '../hooks';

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
    [dispatch]
  );

  const unshareDataset: UnshareCallback = useCallback(
    (datasetId, recipientId) => {
      dispatch(Share.unshareDatasets([datasetId], recipientId));
    },
    [dispatch]
  );

  return (
    <UserDatasetSharingModal
      user={user}
      datasets={selectedDatasets}
      updateDatasetListItem={Update.updateDataset}
      deselectDataset={onDeselectRow}
      shareUserDatasets={shareDatasets}
      context="datasetsList"
      unshareUserDataset={unshareDataset}
      onClose={closeSharingModal}
      dataNoun={dataNoun}
      shareState={state}
    />
  );
};
