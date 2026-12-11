export const ErrorCodes = {
  BadRequest: 'bad-request',
  Unauthorized: 'unauthorized',
  Forbidden: 'forbidden',
  NotFound: 'not-found',
  BadMethod: 'bad-method',
  Conflict: 'conflict',
  Gone: 'gone',
  InvalidInput: 'invalid-input',
  FailedDependency: 'failed-dependency',
  TooEarly: 'too-early',
  InternalServerError: 'server-error',
} as const;

export type ErrorCode = typeof ErrorCodes[keyof typeof ErrorCodes];
