import {
  DatasetId,
  isVdiError,
  PatchDatasetRequest,
} from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { using } from '../../../util';
import { States, WriteActionState } from '../../../util/vdi';
import { vdiThunk } from '../../../vdi';

export type State = WriteActionState;

export const Action = makeActionCreator('ud/list/update', identity<State>);

export const updateDataset = (
  datasetId: DatasetId,
  patch: PatchDatasetRequest
) => [
  Action(States.Pending),
  vdiThunk(async (vdi) =>
    using(await vdi.patchDataset(datasetId, patch), (result) =>
      isVdiError(result) ? Action(States.error(result)) : Action(States.Success)
    )
  ),
];
