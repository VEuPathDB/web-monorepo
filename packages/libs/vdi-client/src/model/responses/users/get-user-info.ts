import * as io from 'io-ts';
import { serverError } from '../container-core/server-error';
import { simpleError } from '../container-core/simple-errors';

export type UserInfo = io.TypeOf<typeof userMetadata>;
const userMetadata = io.type({
  limit: io.number,
  usage: io.number,
});

export type GetUserInfoResponse = io.TypeOf<typeof getUserMetaResponse>;
export const getUserMetaResponse = io.union([
  userMetadata,
  simpleError,
  serverError,
]);