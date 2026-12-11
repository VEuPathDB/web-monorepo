import { isNotVdiError, ServiceError, ErrorCodes } from '@veupathdb/vdi-client';
import { Func } from '../../util';

/** @deprecated */
export const isErrorResponse = (body: any): body is ServiceError => {
  return (
    typeof body === 'object' &&
    'status' in body &&
    typeof body.status === 'string' &&
    Object.values(ErrorCodes).includes(body.status)
  );
};

export const successOrThrow = <T>(
  response: T | ServiceError,
  errorMapper?: Func<ServiceError, Error>
): T => {
  if (isNotVdiError(response)) return response;

  throw (errorMapper ?? simpleError)(response);
};

const simpleError = (e: ServiceError): Error =>
  new Error(e.message ?? e.status);
