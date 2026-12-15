import { InferAction } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { States } from 'ud/utils';
import * as Delete from './delete-datasets';
import * as Fetch from './fetch-datasets';
import * as Share from './share-datasets';
import * as Update from './update-dataset';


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

type Action =
  | InferAction<typeof Delete.Action>
  | InferAction<typeof Fetch.Action>
  | InferAction<typeof Share.Action>
  | InferAction<typeof Update.Action>;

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
