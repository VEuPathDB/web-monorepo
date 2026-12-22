import { InferAction } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { emptyRecord, EmptyState, FileRefMap } from '../../utils';
import { Fetch, Submit } from './action';

export type State = {
  readonly varPropsFiles: FileRefMap;
  readonly documentFiles: FileRefMap;
  readonly formSubmission: Submit.State;
  readonly metadataFetch: Fetch.State;
};

export const initState = (): State => ({
  varPropsFiles: emptyRecord(),
  documentFiles: emptyRecord(),
  formSubmission: EmptyState,
  metadataFetch: EmptyState,
});

type Action =
  | InferAction<typeof Fetch.Action>
  | InferAction<typeof Submit.Action>;

export const reduce = (state: State = initState(), action: Action): State => {
  switch (action.type) {
    case Fetch.Action.type:
      return { ...state, metadataFetch: action.payload };
    case Submit.Action.type:
      return { ...state, formSubmission: action.payload };
    default:
      return state;
  }
};
