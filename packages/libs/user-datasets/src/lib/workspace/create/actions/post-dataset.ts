import {
  ErrorCodes,
  isVdiError,
  NewDatasetResult,
  PostDatasetRequest,
  ServiceError,
  ValidationInfo,
} from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { BiConsumer, ReadActionState, States, using } from '../../../util';
import { vdiThunk } from '../../../vdi';

export type State = ReadActionState<NewDatasetResult>;

export const Action = makeActionCreator('ud/new/submit', identity<State>);

export const postDataset = (
  request: PostDatasetRequest,
  onProgress?: BiConsumer<number, number>
) => [
  Action(States.Pending),
  vdiThunk(async (vdi) =>
    using(await vdi.postDataset(request, onProgress), (res) =>
      Action(isVdiError(res) ? States.error(res) : States.success(res))
    )
  ),
];

export const clearUploadResult = () => Action(States.NotStarted);

export const setValidationError = (errors: ValidationInfo) =>
  Action(
    States.error({
      status: ErrorCodes.InvalidInput,
      errors,
    })
  );

export const setServiceError = (error: ServiceError) =>
  Action(States.error(error));
