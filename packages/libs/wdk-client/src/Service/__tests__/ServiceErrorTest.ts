import {
  ServiceError,
  ThrottledServiceError,
  THROTTLED_MESSAGE,
  isServiceError,
  isThrottledError,
} from '../ServiceError';
import { getTypedError } from '../../Utils/Errors';

const SERVER_TEXT = 'Too Many Requests.  Violates X.';

describe('ThrottledServiceError', () => {
  it('keeps status, response and logMarker', () => {
    const e = new ThrottledServiceError(SERVER_TEXT, 429, 'abc');
    expect(e.status).toBe(429);
    expect(e.response).toBe(SERVER_TEXT);
    expect(e.logMarker).toBe('abc');
  });

  it('message leads with the plain copy', () => {
    expect(new ThrottledServiceError(SERVER_TEXT, 429, 'abc').message).toBe(
      'The server is busy. Please wait a moment and try again. (Too Many Requests.  Violates X.)'
    );
    expect(new ThrottledServiceError('', 503, 'abc').message).toBe(
      THROTTLED_MESSAGE
    );
  });

  it('is still a ServiceError', () => {
    expect(isServiceError(new ThrottledServiceError('', 429, 'abc'))).toBe(
      true
    );
  });
});

describe('isThrottledError', () => {
  it('true for a ThrottledServiceError', () =>
    expect(isThrottledError(new ThrottledServiceError('', 429, 'a'))).toBe(
      true
    ));
  it('false for a plain ServiceError with status 429', () =>
    expect(isThrottledError(new ServiceError('x', '', 429, 'a'))).toBe(false));
  it('false for a plain Error', () =>
    expect(isThrottledError(new Error())).toBe(false));
});

describe('getTypedError for throttled errors', () => {
  it.each([[429], [503]])(
    'shows the plain copy for a throttled %i',
    (status) => {
      const typed = getTypedError(
        new ThrottledServiceError(SERVER_TEXT, status, 'marker-1')
      );
      expect(typed.message).toBe(`${THROTTLED_MESSAGE} (${SERVER_TEXT})`);
      expect(typed.type).toBe('client');
      expect(typed.id).toBe('marker-1');
    }
  );
});
