import { DatasetDetails } from '@veupathdb/vdi-client';
import { InferAction } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { States } from 'ud-utils/vdi';
import { Community, Delete, FetchDataset, FetchSearches, ShareOffer, ShareReceive } from './index';

export type State = {
  readonly fetchDataset: FetchDataset.State;
  readonly fetchSearches: FetchSearches.State;
  readonly communityUpdate: Community.State;
  readonly shareDataset: ShareOffer.State;
  readonly hideShare: ShareReceive.State;
  readonly deleteDataset: Delete.State;

  readonly datasetDetails?: DatasetDetails;
};

export const initState = (): State => ({
  fetchDataset: States.NotStarted,
  fetchSearches: States.NotStarted,
  communityUpdate: States.NotStarted,
  shareDataset: States.NotStarted,
  hideShare: States.NotStarted,
  deleteDataset: States.NotStarted,
});

type Action =
  | InferAction<typeof Community.Action>
  | InferAction<typeof Delete.Action>
  | InferAction<typeof FetchDataset.Action>
  | InferAction<typeof FetchSearches.Action>
  | InferAction<typeof ShareOffer.Action>
  | InferAction<typeof ShareReceive.Action>
  ;

export const reduce = (state: State = initState(), action: Action): State => {
  switch (action.type) {
    case Community.Action.type:
      return { ...state, communityUpdate: action.payload };

    case Delete.Action.type:
      return { ...state, deleteDataset: action.payload };

    case FetchDataset.Action.type:
      return States.isSuccess(action.payload)
        ? { ...state, fetchDataset: action.payload, datasetDetails: action.payload.result }
        : { ...state, fetchDataset: action.payload, datasetDetails: undefined };

    case FetchSearches.Action.type:
      return { ...state, fetchSearches: action.payload };

    case ShareOffer.Action.type:
      return { ...state, shareDataset: action.payload };

    case ShareReceive.Action.type:
      return { ...state, hideShare: action.payload };

    default:
      return state;
  }
};
