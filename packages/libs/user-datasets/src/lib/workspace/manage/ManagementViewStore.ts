import { States } from '../../utils';
import { Action, Community, FetchDataset, FetchSearches, ShareOffer, ShareReceive, Delete } from './actions';

export type State = {
  readonly fetchDataset: FetchDataset.State;
  readonly fetchSearches: FetchSearches.State;
  readonly communityUpdate: Community.State;
  readonly shareDataset: ShareOffer.State;
  readonly hideShare: ShareReceive.State;
  readonly deleteDataset: Delete.State;
};

export const initState = (): State => ({
  fetchDataset: States.NotStarted,
  fetchSearches: States.NotStarted,
  communityUpdate: States.NotStarted,
  shareDataset: States.NotStarted,
  hideShare: States.NotStarted,
  deleteDataset: States.NotStarted,
});

export const reduce = (state: State = initState(), action: Action): State => {
  switch (action.type) {
    case Community.Action.type:
      return { ...state, communityUpdate: action.payload };

    case FetchDataset.Action.type:
      return { ...state, fetchDataset: action.payload };

    case FetchSearches.Action.type:
      return { ...state, fetchSearches: action.payload };

    default:
      return state;
  }
};
