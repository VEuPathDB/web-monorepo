import {
  ContainerCoreErrorCodes,
  ServerErrorBody,
  SimpleServiceErrorBody,
  ValidationErrorBody,
} from '../responses/shared/error-responses';

type ErrorResponse =
  | SimpleServiceErrorBody
  | ServerErrorBody
  | ValidationErrorBody
  ;

export const isNonErrorResponse = <T>(body: T | ErrorResponse): body is T =>
  !isErrorResponse(body);

export const isErrorResponse = (body: any): body is ErrorResponse => {
  return typeof body === 'object'
    && 'status' in body
    && typeof body.status === 'string'
    && Object.values(ContainerCoreErrorCodes).includes(body.status);
};
