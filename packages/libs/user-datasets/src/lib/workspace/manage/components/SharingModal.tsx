import { DatasetDetails } from '@veupathdb/vdi-client';
import React from 'react';
import {
  shareUserDatasets,
  unshareUserDataset,
} from '../../../Actions/UserDatasetsActions';
import { UserDatasetSharingModal } from '../../../common/components';
import { Runnable } from '../../../util';
import { useShareState } from '../../list/hooks';
import { useWorkspaceContext } from '../../WorkspaceContext';

export type DatasetSharingModalProps = {
  readonly onClose: Runnable;
  readonly dataset: DatasetDetails;
};

/**
 * Ugly wrapper around the user dataset sharing modal class component to provide
 * values from hooks.
 */
export const DatasetSharingModalWrapper = ({
  dataset,
  onClose,
}: DatasetSharingModalProps): React.ReactElement => {
  const {
    user,
    workspaceConfig: { dataNoun },
  } = useWorkspaceContext();
  const state = useShareState();

  return (
    <UserDatasetSharingModal
      context="datasetDetails"
      dataset={dataset}
      dataNoun={dataNoun}
      onClose={onClose}
      shareState={state}
      shareUserDatasets={shareUserDatasets}
      unshareUserDataset={unshareUserDataset}
      user={user!}
    />
  );
};
