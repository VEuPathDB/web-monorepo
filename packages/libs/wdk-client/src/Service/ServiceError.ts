export class ServiceError extends Error {
  name = 'ServiceError';
  constructor(
    message: string,
    public response: string,
    public status: number,
    public logMarker: string
  ) {
    super(`${message}: ${response}`);
  }
}

export const THROTTLED_MESSAGE =
  'The server is busy. Please wait a moment and try again.';

/**
 * A request the server kept throttling (429, or 503 with Retry-After) until
 * the client gave up retrying. Still a ServiceError (same `name`), so
 * existing `isServiceError` checks continue to match.
 */
export class ThrottledServiceError extends ServiceError {
  readonly isThrottled = true;
  constructor(response: string, status: number, logMarker: string) {
    super(THROTTLED_MESSAGE, response, status, logMarker);
    this.message = response
      ? `${THROTTLED_MESSAGE} (${response})`
      : THROTTLED_MESSAGE;
  }
}

export function isServiceError(error: unknown): error is ServiceError {
  return error instanceof Error && error.name === 'ServiceError';
}

export function isThrottledError(
  error: unknown
): error is ThrottledServiceError {
  return isServiceError(error) && (error as any).isThrottled === true;
}

export function isServerError(error: unknown): error is ServiceError {
  return isServiceError(error) && error.status >= 500;
}

export function isClientError(error: unknown): error is ServiceError {
  return (
    isServiceError(error) &&
    error.status !== 422 &&
    error.status >= 400 &&
    error.status < 500
  );
}

export function isInputError(error: unknown): error is ServiceError {
  return isServiceError(error) && error.status === 422;
}
