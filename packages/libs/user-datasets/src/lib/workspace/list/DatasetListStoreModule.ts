import {
  Action,
  ActionState,
  Delete,
  Fetch,
  Update,
  Share,
} from './actions';

export type State = ActionState;

const initialState = (): State => ({
  deleteState: { status: Delete.Status.NotStarted },
  fetchState: { status: Fetch.Status.NotStarted },
  updateState: { status: Update.Status.NotStarted },
  shareState: { status: Share.Status.NotStarted },
});

export function reduce(state: State = initialState(), { type, payload }: Action): State {
  switch (type) {
    case Delete.Action.type:
      return { ...state, deleteState: payload };

    case Fetch.Action.type:
      return { ...state, fetchState: payload };

    case Share.Action.type:
      return { ...state, shareState: payload };

    case Update.Action.type:
      return { ...state, updateState: payload };

    default:
      return state;
  }
}
