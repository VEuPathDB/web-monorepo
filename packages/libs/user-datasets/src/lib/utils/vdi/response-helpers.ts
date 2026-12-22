import { isNotVdiError, ServiceError } from '@veupathdb/vdi-client';
import { Func } from '../types';

export const successOrThrow = <T>(
  response: T | ServiceError,
  errorMapper?: Func<ServiceError, Error>
): T => {
  if (isNotVdiError(response)) return response;

  throw (errorMapper ?? simpleError)(response);
};

const simpleError = (e: ServiceError): Error =>
  new Error(e.message ?? e.status);
