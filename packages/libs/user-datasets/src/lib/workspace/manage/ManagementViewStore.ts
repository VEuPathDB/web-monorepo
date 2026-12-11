import { Action, Community, FetchDataset, FetchSearches } from './actions';

export type State = {
  readonly fetchDataset: FetchDataset.State;
  readonly fetchSearches: FetchSearches.State;
  readonly communityUpdate: Community.State;
};

export const initState = (): State => ({
  fetchDataset: { status: FetchDataset.Status.NotStarted },
  fetchSearches: { status: FetchSearches.Status.NotStarted },
  communityUpdate: { status: Community.Status.NotStarted },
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
