import { TypeOf, undefined, union } from 'io-ts';
import { serverError } from '../container-core/server-error';
import { simpleError } from '../container-core/simple-errors';
import { validationError } from '../container-core/validation-error';

export type PatchDatasetResponse = TypeOf<typeof patchDatasetResponse>;
export const patchDatasetResponse = union([
  undefined, // 204 has no response body
  validationError,
  simpleError,
  serverError,
]);
