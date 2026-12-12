import { States } from '../../utils';
import { Action, Delete, Fetch, Share, Update } from './actions';

export type State = {
  readonly deleteState: Delete.State;
  readonly fetchState: Fetch.State;
  readonly shareState: Share.State;
  readonly updateState: Update.State;
};

export const initialState = (): State => ({
  deleteState: States.NotStarted,
  fetchState: States.NotStarted,
  updateState: States.NotStarted,
  shareState: States.NotStarted,
});

export function reduce(state: State = initialState(), action: Action): State {
  switch (action.type) {
    case Delete.Action.type:
      return { ...state, deleteState: action.payload };

    case Fetch.Action.type:
      return { ...state, fetchState: action.payload };

    case Share.Action.type:
      return { ...state, shareState: action.payload };

    case Update.Action.type:
      return { ...state, updateState: action.payload };

    default:
      return state;
  }
}
