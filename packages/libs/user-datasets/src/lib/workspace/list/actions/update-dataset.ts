import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { ContainerCoreErrorCodes, ValidationErrors } from '../../../vdi/responses';
import { identity } from 'lodash';
import { DatasetPatchRequest } from '../../../vdi/requests';
import { DatasetId } from '../../../vdi';
import { isErrorResponse, vdiThunk } from '../../../vdi/utils';

export enum Status {
  NotStarted,
  Pending,
  Success,
  Invalid,
  Error,
}

export type State =
  | { readonly status: (
    | Status.NotStarted
    | Status.Pending
    | Status.Success
  ) }
  | {
    readonly status: Status.Invalid;
    readonly validationErrors: ValidationErrors;
  }
  | {
    readonly status: Status.Error;
    readonly message: string;
  }
  ;

export const Action = makeActionCreator("ud/list/update", identity<State>);

export const updateDataset = (datasetId: DatasetId, patch: DatasetPatchRequest) => [
  Action({ status: Status.Pending }),
  vdiThunk(async vdi => {
    try {
      const result = await vdi.patchDatasetDetails(datasetId, patch);

      if (isErrorResponse(result)) {
        switch (result.status) {
          case ContainerCoreErrorCodes.InvalidInput:
            return Action({
              status: Status.Invalid,
              validationErrors: result.errors,
            });
          default:
            return Action({
              status: Status.Error,
              message: result.message ?? result.status,
            });
        }
      }

      return Action({ status: Status.Success });
    } catch (e) {
      return Action({ status: Status.Error, message: String(e) });
    }
  }),
];
