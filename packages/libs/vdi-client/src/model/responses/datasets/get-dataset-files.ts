import { TypeOf, union } from 'io-ts';
import { fileIndex } from '../common/files';
import { serverError } from '../container-core/server-error';
import { simpleError } from '../container-core/simple-errors';

export type GetDatasetFilesResponse = TypeOf<typeof getDatasetFilesResponse>;
export const getDatasetFilesResponse = union([
  fileIndex,
  simpleError,
  serverError,
]);