import { DatasetId, isVdiError, ServiceError } from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import Lodash from 'lodash';
import { States, WriteActionState } from '../../../util/vdi';
import { vdiThunk } from '../../../vdi';

export type State = WriteActionState<ReadonlyArray<ServiceError>>;

export const Action = makeActionCreator(
  'ud/list/delete',
  Lodash.identity<State>
);

export const deleteDatasets = (datasetIds: Iterable<DatasetId>) => [
  Action(States.Pending),
  vdiThunk(async (vdi) => {
    const messages: Array<ServiceError> = [];

    for (const datasetId of datasetIds) {
      const res = await vdi.deleteDataset(datasetId);

      if (isVdiError(res)) {
        messages.push(res);
      }
    }

    return messages.length > 0
      ? Action(States.error(messages))
      : Action(States.Success);
  }),
];
