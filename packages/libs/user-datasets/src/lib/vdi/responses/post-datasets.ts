import * as io from 'io-ts';
import {
  serverErrorBody,
  validationErrorBody,
  simpleErrorBody,
} from './shared/error-responses';

const datasetPostResponseBody = io.type({ datasetId: io.string });

export const datasetPostResponse = io.union([
  datasetPostResponseBody,
  validationErrorBody,
  simpleErrorBody,
  serverErrorBody,
]);

export type DatasetPostResponseBody = io.TypeOf<typeof datasetPostResponseBody>;
export type DatasetPutResponseBody = DatasetPostResponseBody;

export type DatasetPostResponse = io.TypeOf<typeof datasetPostResponse>;
export type DatasetPutResponse = DatasetPostResponse;
