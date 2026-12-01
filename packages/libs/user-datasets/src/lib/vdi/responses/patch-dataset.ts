import * as io from 'io-ts';
import { serverErrorBody, validationErrorBody, simpleErrorBody } from './shared/error-responses';

export const datasetPatchResponse = io.union([
  io.undefined, // 204 has no response body
  validationErrorBody,
  simpleErrorBody,
  serverErrorBody,
]);

export type DatasetPatchResponse = io.TypeOf<typeof datasetPatchResponse>;
