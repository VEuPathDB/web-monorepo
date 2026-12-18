import { intersection, literal, partial, string, type, TypeOf, union } from 'io-ts';
import { ErrorCodes } from './error-codes';

const makeErrorBody = <T extends string>(status: T) => intersection([
  type({ status: literal(status) }),
  partial({ message: string }),
]);

export const cc400Body = makeErrorBody(ErrorCodes.BadRequest);
export const cc401Body = makeErrorBody(ErrorCodes.Unauthorized);
export const cc403Body = makeErrorBody(ErrorCodes.Forbidden);
export const cc404Body = makeErrorBody(ErrorCodes.NotFound);
export const cc405Body = makeErrorBody(ErrorCodes.BadMethod);
export const cc409Body = makeErrorBody(ErrorCodes.Conflict);
export const cc410Body = makeErrorBody(ErrorCodes.Gone);
export const cc424Body = makeErrorBody(ErrorCodes.FailedDependency);
export const cc425Body = makeErrorBody(ErrorCodes.TooEarly);

export const simpleError = union([
  cc400Body,
  cc401Body,
  cc403Body,
  cc404Body,
  cc405Body,
  cc409Body,
  cc410Body,
  cc424Body,
  cc425Body,
]);

export type BadRequestError = TypeOf<typeof cc400Body>;
export type UnauthorizedError = TypeOf<typeof cc401Body>;
export type ForbiddenError = TypeOf<typeof cc403Body>;
export type NotFoundError = TypeOf<typeof cc404Body>;
export type BadMethodError = TypeOf<typeof cc405Body>;
export type ConflictError = TypeOf<typeof cc409Body>;
export type GoneError = TypeOf<typeof cc410Body>;
export type FailedDependencyError = TypeOf<typeof cc424Body>;
export type TooEarlyError = TypeOf<typeof cc425Body>;

export type SimpleServiceError =
  | BadRequestError
  | UnauthorizedError
  | ForbiddenError
  | NotFoundError
  | BadMethodError
  | ConflictError
  | GoneError
  | FailedDependencyError
  | TooEarlyError
  ;
