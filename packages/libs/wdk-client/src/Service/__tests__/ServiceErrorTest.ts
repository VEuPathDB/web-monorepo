import {
  ServiceError,
  ThrottledServiceError,
  THROTTLED_MESSAGE,
  isServiceError,
  isThrottledError,
  throttledErrorFromResponse,
} from '../ServiceError';
import { getTypedError } from '../../Utils/Errors';

const SERVER_TEXT = 'Too Many Requests.  Violates X.';

const response = (status: number, headers: Record<string, string> = {}) => ({
  status,
  headers: {
    get: (name: string) => {
      const key = Object.keys(headers).find(
        (k) => k.toLowerCase() === name.toLowerCase()
      );
      return key == null ? null : headers[key];
    },
  },
});

describe('throttledErrorFromResponse', () => {
  it('makes a ThrottledServiceError for a final 429', () => {
    const e = throttledErrorFromResponse(
      response(429, { 'x-log-marker': 'm1' }),
      SERVER_TEXT
    );
    expect(isThrottledError(e)).toBe(true);
    expect(e && e.status).toBe(429);
    expect(e && e.logMarker).toBe('m1');
    expect(e && e.message).toBe(THROTTLED_MESSAGE);
    expect(e && e.response).toBe(SERVER_TEXT);
  });

  it('makes one for a 503 with Retry-After', () =>
    expect(
      isThrottledError(
        throttledErrorFromResponse(response(503, { 'Retry-After': '3' }), '')
      )
    ).toBe(true));

  it('generates a log marker when the server sends none', () => {
    const e = throttledErrorFromResponse(response(429), '');
    expect(e && e.logMarker).toMatch(/\S/);
  });

  it.each([[500], [404], [200]])('returns undefined for %i', (status) =>
    expect(throttledErrorFromResponse(response(status), '')).toBeUndefined()
  );

  it('returns undefined for a plain 503', () =>
    expect(throttledErrorFromResponse(response(503), '')).toBeUndefined());
});

describe('ThrottledServiceError', () => {
  it('keeps status, response and logMarker', () => {
    const e = new ThrottledServiceError(SERVER_TEXT, 429, 'abc');
    expect(e.status).toBe(429);
    expect(e.response).toBe(SERVER_TEXT);
    expect(e.logMarker).toBe('abc');
  });

  it('message is exactly the plain copy, whatever the server sent', () => {
    expect(new ThrottledServiceError(SERVER_TEXT, 429, 'abc').message).toBe(
      'The server is busy. Please wait a moment and try again.'
    );
    expect(
      new ThrottledServiceError('<!DOCTYPE HTML><html>503</html>', 503, 'abc')
        .message
    ).toBe(THROTTLED_MESSAGE);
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
      expect(typed.message).toBe(THROTTLED_MESSAGE);
      expect(typed.type).toBe('client');
      expect(typed.id).toBe('marker-1');
    }
  );

  it('keeps the plain copy after the URL is appended to the message', () => {
    // _fetchJson's appendUrlAndRethrow rewrites error.message per request;
    // the modal groups by message, so throttled errors must all read the same.
    const error = new ThrottledServiceError(SERVER_TEXT, 429, 'marker-1');
    error.message += ' (Attempting to request http://example.org/service/a.)';
    expect(getTypedError(error).message).toBe(THROTTLED_MESSAGE);
  });
});
