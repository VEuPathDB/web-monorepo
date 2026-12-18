export type XHRMethod = 'POST' | 'PUT' | 'PATCH';

export interface XHRConfig {
  readonly url: string;
  readonly method: XHRMethod;

  /**
   * Body content type.
   *
   * If unset, one of the following will be used:
   *
   * 1. If the body is a file, then the MIME type of the file as assumed by the
   *    browser.
   * 2. If the body is a string, then 'text/plain' will be used.
   * 3. If the body is null, no content-type will be set.
   * 3. Else, 'application/octet-stream' will be used.
   */
  readonly contentType?: string;

  /**
   * Request body to send.
   */
  readonly body: Document | XMLHttpRequestBodyInit | null;

  /**
   * Optional callback to be executed on progress event from the request.
   */
  readonly onProgress?: (current: number, total: number) => void;

  /**
   * Optional headers to include with the request.
   *
   * A content-type header set here will be ignored.
   */
  readonly headers?: Record<string, string>;
}
