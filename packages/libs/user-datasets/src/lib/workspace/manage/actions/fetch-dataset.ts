import {
  DatasetDetails,
  DatasetId,
  ErrorCodes,
  isVdiError,
} from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { vdiThunk } from '../../../vdi';

export enum Status {
  NotStarted,
  Pending,
  Success,
  NotFound,
  Error,
}

export type State =
  | {
      readonly status:
        | Status.NotStarted
        | Status.Pending
        | Status.NotFound
        | Status.Error;
    }
  | {
      readonly status: Status.Success;
      readonly dataset: DatasetDetails;
    };

export const Action = makeActionCreator(
  'ud/managment/dataset',
  identity<State>
);

export const fetchDataset = (datasetId: DatasetId) => [
  Action({ status: Status.Pending }),
  vdiThunk(async (vdi) => {
    const result = await vdi.getDatasetDetails(datasetId);

    if (isVdiError(result)) {
      return result.status === ErrorCodes.NotFound
        ? Action({ status: Status.NotFound })
        : Action({ status: Status.Error });
    }

    return Action({ status: Status.Success, dataset: result });
  }),
];
