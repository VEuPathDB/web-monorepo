import {
  PartialDatasetPostDetails,
  PartialDatasetType,
} from '@veupathdb/vdi-client';
import { InferAction } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { merge } from 'lodash';
import { projectId } from '../../config';
import { FileRefMap, Nullable, States } from '../../util';
import {
  patchMetadata,
  setDataFiles,
  setDataType,
  setVarPropsFiles,
} from './actions';
import * as Create from './actions/post-dataset';

export const initMetadataState = ({
  name,
  version,
}: PartialDatasetType): PartialDatasetPostDetails => ({
  type: { name, version },
  installTargets: [projectId],
  origin: 'direct-upload',
  visibility: 'private',
});

export const initState = (
  type: Nullable<PartialDatasetType> = null
): State => ({
  selectedType: null,
  metadata: type == null ? {} : initMetadataState(type),
  submitRequest: States.NotStarted,
  dataFiles: {},
  varPropsFiles: {},
});

export type State = {
  readonly selectedType: Nullable<PartialDatasetType>;
  readonly metadata: PartialDatasetPostDetails;
  readonly dataFiles: FileRefMap;
  readonly varPropsFiles: FileRefMap;
  readonly submitRequest: Create.State;
  readonly dataUrl?: string;
};

type Action =
  | InferAction<typeof Create.Action>
  | InferAction<typeof patchMetadata>
  | InferAction<typeof setDataType>
  | InferAction<typeof setDataFiles>
  | InferAction<typeof setVarPropsFiles>;

export const reduce = (state: State = initState(), action: Action): State => {
  switch (action.type) {
    case patchMetadata.type:
      return {
        ...state,
        metadata: merge({ ...state.metadata }, action.payload),
      };

    case setDataType.type:
      return action.payload === state.selectedType
        ? state
        : {
            ...state,
            selectedType: action.payload,
            metadata: initMetadataState(action.payload),
          };

    case setDataFiles.type:
      return { ...state, dataFiles: action.payload };

    case setVarPropsFiles.type:
      return { ...state, varPropsFiles: action.payload };

    case Create.Action.type:
      return { ...state, submitRequest: action.payload };

    default:
      return state;
  }
};
