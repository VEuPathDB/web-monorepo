import { InferAction } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { merge } from 'lodash';
import * as Form from './form-state';
import * as Submit from './post-dataset';
import { initMetadataState, initState, State } from './state';

export type Action =
  | InferAction<typeof Form.patchMetadata>
  | InferAction<typeof Form.resetFormState>
  | InferAction<typeof Form.setDataFiles>
  | InferAction<typeof Form.setDataType>
  | InferAction<typeof Form.setDataUrl>
  | InferAction<typeof Form.setVarPropsFiles>
  | InferAction<typeof Submit.Action>
  ;

export const reduce = (state: State = initState(), action: Action): State => {
  switch (action.type) {
    case Form.patchMetadata.type:
      return { ...state, metadata: merge({ ...state.metadata }, action.payload) };

    case Form.resetFormState.type:
      return { ...state, ...initState() };

    case Form.setDataFiles.type:
      return { ...state, dataFiles: action.payload };

    case Form.setDataType.type:
      // If the form data type is changing, reset everything to avoid tracking
      // potentially hidden or invalid form state for fields that have changed
      // in visibility or meaning.
      return action.payload === state.selectedType
        ? state
        : {
            ...state,
            ...initState(),
            metadata: initMetadataState(action.payload),
          };

    case Form.setDataUrl.type:
      return { ...state, dataUrl: action.payload };

    case Form.setVarPropsFiles.type:
      return { ...state, varPropsFiles: action.payload };

    case Submit.Action.type:
      return { ...state, submitRequest: action.payload };

    default:
      return state;
  }
};
