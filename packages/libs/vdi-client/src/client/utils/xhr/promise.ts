import { XHRConfig } from './config';
import { XHRError, XHRErrorType } from './errors';
import { XhrResponse } from './XhrResponse';

/**
 * Executes an XHMLHttpRequest as a promise.
 *
 * If an error is encountered while attempting to send the request, the
 * rejection type will be an `XHRError` instance.
 *
 * IMPORTANT: Non-success HTTP response codes do _not_ count as errors, and will
 * be passed as a success result.
 */
export async function asyncXHR(config: XHRConfig): Promise<XhrResponse> {
  const xhr = new XMLHttpRequest();

  const makeError = (type: XHRErrorType): XHRError => ({
    url: config.url,
    method: config.method,
    type,
  });

  return new Promise((good, bad) => {
    xhr.addEventListener('abort', _ => bad(makeError(XHRErrorType.Abort)));
    xhr.addEventListener('error', _ => bad(makeError(XHRErrorType.Error)));
    xhr.addEventListener('timeout', _ => bad(makeError(XHRErrorType.Timeout)));
    xhr.addEventListener('load', _ => good(new XhrResponse(xhr)));

    if (config.onProgress)
      xhr.upload.addEventListener(
        'progress',
        e => config.onProgress!(e.loaded, e.total),
      );

    xhr.open(config.method, config.url);

    const headers = config.headers ?? {};

    if (!config.body) {
      Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
      xhr.send();
      return;
    }

    let contentType: string | null;

    if (config.contentType) {
      contentType = config.contentType === 'multipart/form-data'
        ? null
        : config.contentType;
    } else if (typeof config.body === 'string') {
      contentType = 'text/plain';
    } else if (resemblesFile(config.body)) {
      contentType = config.body.type;
    } else {
      contentType = 'application/octet-stream';
    }

    if (contentType) {
      headers['Content-Type'] = contentType;
    }

    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.send(config.body);
  });
}

function resemblesFile(body: any): body is File {
  return (
    typeof body === 'object' &&
    Object.hasOwn(body, 'type') &&
    Object.hasOwn(body, 'name') &&
    Object.hasOwn(body, 'size') &&
    Object.hasOwn(body, 'lastModified')
  );
}
