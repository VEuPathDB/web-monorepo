import { union } from 'io-ts';
import { ServerError, serverError } from './server-error';
import { SimpleServiceError, simpleError } from './simple-errors';
import { ValidationError, validationError } from './validation-error';

export const errorUnion = union([
  validationError,
  simpleError,
  serverError,
]);

export type ServiceError =
  | ValidationError
  | SimpleServiceError
  | ServerError
  ;
