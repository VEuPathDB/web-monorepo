import { XHRMethod } from './config';

export enum XHRErrorType {
  Abort,
  Error,
  Timeout,
}

export interface XHRError {
  readonly url: string;
  readonly method: XHRMethod;
  readonly type: XHRErrorType;
}
