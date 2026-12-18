import { ErrorCode, ErrorCodes, ServiceError } from '../model';

export const isVdiError = <T>(res: T | ServiceError): res is ServiceError =>
  res != null
  && typeof res === 'object'
  && 'status' in res
  && typeof res.status === 'string'
  && Object.values(ErrorCodes).includes(res.status);

export const isNotVdiError = <T>(res: T | ServiceError): res is T =>
  !isVdiError(res);

export const vdiErrorToHttpCode = (code: ErrorCode): number => {
  switch (code) {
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
      throw new Error(`illegal state: unrecognized container core status code '${code}'`);
  }
};

export const serviceErrorToJsError = (error: ServiceError): Error =>
  new Error(error.message ?? error.status);

export const successOrThrow = async <T>(res: Promise<T | ServiceError>): Promise<T> => {
  const tmp = await res;
  if (isVdiError(tmp))
    throw serviceErrorToJsError(tmp);

  return tmp;
};
