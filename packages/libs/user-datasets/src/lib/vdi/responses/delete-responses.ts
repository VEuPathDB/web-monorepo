import * as io from 'io-ts';
import { serverErrorBody, simpleErrorBody } from './shared/error-responses';

export const deleteResponse = io.union([
  io.undefined,
  simpleErrorBody,
  serverErrorBody,
]);

export type DatasetDeleteResponse = io.TypeOf<typeof deleteResponse>;
export type DatasetPropertiesDeleteResponse = io.TypeOf<typeof deleteResponse>;
