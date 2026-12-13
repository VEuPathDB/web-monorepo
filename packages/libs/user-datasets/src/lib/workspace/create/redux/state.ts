import { PartialDatasetPostDetails, PartialDatasetType } from '@veupathdb/vdi-client';
import { emptyObject, FileRefMap, States } from '../../../utils';
import { Nullable } from '../../../utils/types';
import { projectId } from '../../../window-context';
import { State as SubmitState } from './post-dataset';

export const initState = (): State => ({
  selectedType: null,
  metadata: emptyObject(),
  submitRequest: States.NotStarted,
  dataFiles: emptyObject(),
  varPropsFiles: emptyObject(),
});

export const initMetadataState = ({ name, version }: PartialDatasetType): PartialDatasetPostDetails => ({
  type: { name, version },
  installTargets: [projectId],
  origin: 'direct-upload',
  visibility: 'private',
});

export type State = {
  readonly selectedType: Nullable<PartialDatasetType>;
  readonly metadata: PartialDatasetPostDetails;
  readonly dataFiles: FileRefMap;
  readonly varPropsFiles: FileRefMap;
  readonly submitRequest: SubmitState;
  readonly dataUrl?: string;
};
