import { InferAction } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';

import * as Delete from './delete-datasets';
import * as Fetch from './fetch-datasets';
import * as Share from './share-datasets';
import * as Update from './update-dataset';

export { Delete, Fetch, Share, Update };

export type Action =
  | InferAction<typeof Delete.Action>
  | InferAction<typeof Fetch.Action>
  | InferAction<typeof Share.Action>
  | InferAction<typeof Update.Action>
  ;

export type ActionState = {
  readonly deleteState: Delete.State;
  readonly fetchState: Fetch.State;
  readonly shareState: Share.State;
  readonly updateState: Update.State;
};

export { deleteDatasets } from './delete-datasets'
export { fetchDatasetList } from './fetch-datasets';
export { shareDatasets, unshareDatasets } from './share-datasets';
export { updateDataset } from './update-dataset';
export { updateProjectFilter } from './update-preferences';