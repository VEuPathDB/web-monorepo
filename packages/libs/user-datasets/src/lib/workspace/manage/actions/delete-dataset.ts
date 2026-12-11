import { DatasetId, isVdiError, ServiceError } from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { using } from '../../../util';
import { vdiThunk } from '../../../vdi';

export enum Status {
  NotStarted,
  Pending,
  Success,
  Error,
}

export type State =
  | { readonly status: Status.NotStarted | Status.Pending | Status.Success }
  | {
      readonly status: Status.Error;
      readonly error: ServiceError;
    };

export const Action = makeActionCreator('ud/list/delete', identity<State>);

export const deleteDataset = (dataset: DatasetId) => [
  Action({ status: Status.Pending }),
  vdiThunk(async (vdi) =>
    using(await vdi.deleteDataset(dataset), (res) =>
      isVdiError(res)
        ? Action({ status: Status.Error, error: res })
        : Action({ status: Status.Success })
    )
  ),
];
