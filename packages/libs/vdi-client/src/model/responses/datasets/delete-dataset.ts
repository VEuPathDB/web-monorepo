import * as io from 'io-ts';
import { serverError } from '../container-core/server-error';
import { simpleError } from '../container-core/simple-errors';

export type DeleteDatasetResponse = io.TypeOf<typeof deleteDatasetResponse>;
export const deleteDatasetResponse = io.union([
  io.undefined,
  simpleError,
  serverError,
]);