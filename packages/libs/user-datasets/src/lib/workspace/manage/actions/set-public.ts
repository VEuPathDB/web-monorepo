import {
  DatasetId,
  isVdiError,
  ServiceError,
  Visibility,
} from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { using } from '../../../util';
import { States, WriteActionState } from '../../../util/vdi';
import { vdiThunk } from '../../../vdi';

export type State = WriteActionState;

export const Action = makeActionCreator(
  'ud/mgmt/change-visibility',
  identity<State>
);

export const updateDatasetVisibility = (
  datasetId: DatasetId,
  visibility: Visibility
) => [
  Action(States.Pending),
  vdiThunk(async (vdi) =>
    using(
      await vdi.patchDataset(datasetId, { visibility: { value: visibility } }),
      (response) =>
        isVdiError(response)
          ? Action(States.error(response))
          : Action(States.Success)
    )
  ),
];
