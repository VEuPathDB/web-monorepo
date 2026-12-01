import {
  ContainerCoreErrorCode,
  ContainerCoreErrorCodes,
  ServiceError,
} from '../responses/shared/error-responses';


export const isNonErrorResponse = <T>(body: T | ServiceError): body is T =>
  !isErrorResponse(body);

export const isErrorResponse = (body: any): body is ServiceError => {
  return typeof body === 'object'
    && 'status' in body
    && typeof body.status === 'string'
    && Object.values(ContainerCoreErrorCodes).includes(body.status);
};

export const ccStatusToHttpStatus = (status: ContainerCoreErrorCode): number => {
  switch (status) {
    case 'bad-request':       return 400;
    case 'unauthorized':      return 401;
    case 'forbidden':         return 403;
    case 'not-found':         return 404;
    case 'bad-method':        return 405;
    case 'conflict':          return 409;
    case 'gone':              return 410;
    case 'invalid-input':     return 422;
    case 'failed-dependency': return 424;
    case 'too-early':         return 425;
    case 'server-error':      return 500;
    default:
      throw new Error(`illegal state: unrecognized container core status code '${status}'`);
  }
};